
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.database import (
    init_db,
    create_conversation,
    conversation_exists,
    save_message,
    get_recent_messages,
    get_all_conversations,
    get_conversation_messages
)

from app.schemas.ingestion import (
    CustomerRequest,
    IngestionResponse,
    TokenMetadata
)

from app.services.llm_service import (
    analyze_with_llm,
    SYSTEM_PROMPT
)

from app.services.response_service import (
    generate_response,
    SYSTEM_PROMPT as RESPONSE_SYSTEM_PROMPT
)

from app.utils.security import check_input

from app.utils.token_counter import (
    calculate_token_metadata,
    calculate_total_token_metadata
)


app = FastAPI(
    title="AI Customer Support Assistant",
    description="An AI assistant that understands and responds to customer support queries",
    version="3.0"
)


@app.on_event("startup")
def startup_event():
    init_db()


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://nexora-ai-wheat-tau.vercel.app"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def home():
    return {
        "message": "AI Customer Support Assistant is running"
    }


@app.get("/conversations")
def list_conversations():
    return get_all_conversations()


@app.get("/conversations/{conversation_id}/messages")
def list_conversation_messages(conversation_id: str):

    if not conversation_exists(conversation_id):
        raise HTTPException(
            status_code=404,
            detail="Conversation not found."
        )

    return get_conversation_messages(conversation_id)


@app.post("/analyze", response_model=IngestionResponse)
def analyze_message(request: CustomerRequest):

    if not check_input(request.message):
        raise HTTPException(
            status_code=400,
            detail="Suspicious input detected. Request rejected."
        )

    try:
        # Step 1: Create or identify conversation
        conversation_id = request.conversation_id

        if conversation_id is None:
            conversation_id = create_conversation(
                request.message[:50]
            )

        elif not conversation_exists(conversation_id):
            raise HTTPException(
                status_code=404,
                detail="Conversation not found."
            )

        # Step 2: Retrieve previous 12 messages
        history = get_recent_messages(
            conversation_id,
            limit=12
        )

        # Step 3: Save current customer message
        save_message(
            conversation_id,
            "user",
            request.message
        )

        # Step 4: Classify intent using conversation history
        analysis = analyze_with_llm(
            request.message,
            history
        )

        first_input = (
            SYSTEM_PROMPT
            + str(history)
            + request.message
        )

        first_output = analysis.model_dump_json()

        # Step 5: Handle unrelated questions
        if analysis.intent == "out_of_scope":

            answer = (
                "I'm sorry, but I can only help with "
                "customer support related questions. "
                "Please ask me something related to your account, "
                "payments, transactions or account access."
            )

            token_data = calculate_token_metadata(
                first_input,
                first_output
            )

        else:
            # Step 6: Generate response using conversation history
            answer = generate_response(
                request.message,
                analysis,
                history
            )

            second_input = (
                RESPONSE_SYSTEM_PROMPT
                + str(history)
                + request.message
                + analysis.model_dump_json()
            )

            second_output = answer

            # Step 7: Calculate combined token metadata
            token_data = calculate_total_token_metadata(
                first_input,
                first_output,
                second_input,
                second_output
            )

        # Step 8: Save AI response
        save_message(
            conversation_id,
            "assistant",
            answer
        )

        # Step 9: Return final response
        return IngestionResponse(
            conversation_id=conversation_id,
            analysis=analysis,
            answer=answer,
            token_metadata=TokenMetadata(**token_data)
        )

    except HTTPException:
        raise

    except Exception as error:
        print("Processing error:", error)

        raise HTTPException(
            status_code=502,
            detail="Unable to process customer message"
        )
