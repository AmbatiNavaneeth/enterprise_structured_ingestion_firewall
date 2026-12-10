
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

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
    version="2.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def home():
    return {"message": "AI Customer Support Assistant is running"}


@app.post("/analyze", response_model=IngestionResponse)
def analyze_message(request: CustomerRequest):

    if not check_input(request.message):
        raise HTTPException(
            status_code=400,
            detail="Suspicious input detected. Request rejected."
        )

    try:
        # First LLM call: Identify customer intent
        analysis = analyze_with_llm(request.message)

        first_input = SYSTEM_PROMPT + request.message
        first_output = analysis.model_dump_json()

        # Stop unrelated questions before the second LLM call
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

            return IngestionResponse(
                analysis=analysis,
                answer=answer,
                token_metadata=TokenMetadata(**token_data)
            )

        # Second LLM call: Generate customer-friendly response
        answer = generate_response(
            request.message,
            analysis
        )

        second_input = (
            RESPONSE_SYSTEM_PROMPT
            + request.message
            + analysis.model_dump_json()
        )

        second_output = answer

        # Calculate combined token usage
        token_data = calculate_total_token_metadata(
            first_input,
            first_output,
            second_input,
            second_output
        )

        return IngestionResponse(
            analysis=analysis,
            answer=answer,
            token_metadata=TokenMetadata(**token_data)
        )

    except Exception as error:
        print("Processing error:", error)
        raise HTTPException(
            status_code=502,
            detail="Unable to process customer message"
        )
