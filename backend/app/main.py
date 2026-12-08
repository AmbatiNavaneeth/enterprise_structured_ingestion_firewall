
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.schemas.ingestion import (
    CustomerRequest,
    IngestionResponse,
    TokenMetadata
)
from app.services.llm_service import analyze_with_llm, SYSTEM_PROMPT
from app.utils.security import check_input
from app.utils.token_counter import calculate_token_metadata


app = FastAPI(
    title="Enterprise Structured Ingestion Firewall",
    description="Converts customer text into validated structured data",
    version="1.0"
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
    return {
        "message": "Enterprise Ingestion Firewall is running"
    }


@app.post("/analyze", response_model=IngestionResponse)
def analyze_message(request: CustomerRequest):

    if not check_input(request.message):
        raise HTTPException(
            status_code=400,
            detail="Suspicious input detected. Request rejected."
        )

    try:
        result = analyze_with_llm(request.message)

        token_data = calculate_token_metadata(
            SYSTEM_PROMPT + request.message,
            result.model_dump_json()
        )

        return IngestionResponse(
            analysis=result,
            token_metadata=TokenMetadata(**token_data)
        )

    except Exception as error:
        print("Processing error:", error)

        raise HTTPException(
            status_code=502,
            detail="Unable to process customer message"
        )
