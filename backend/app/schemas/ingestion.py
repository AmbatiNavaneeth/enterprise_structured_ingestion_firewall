
from pydantic import BaseModel, Field, ConfigDict
from typing import Literal


class CustomerRequest(BaseModel):
    message: str = Field(min_length=5, max_length=5000)
    conversation_id: str | None = None


class SupportAnalysis(BaseModel):
    model_config = ConfigDict(extra="forbid")

    intent: Literal[
        "account_closure",
        "transaction_issue",
        "account_access",
        "fraud_report",
        "general_query",
        "out_of_scope"
    ]

    risk: Literal["low", "medium", "high"]

    priority: Literal["low", "normal", "urgent"]

    amount: float | None = Field(default=None, gt=0)

    currency: str | None = None


class TokenMetadata(BaseModel):
    input_tokens: int
    output_tokens: int
    total_tokens: int


class IngestionResponse(BaseModel):
    conversation_id: str
    analysis: SupportAnalysis
    answer: str
    token_metadata: TokenMetadata
