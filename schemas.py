
from pydantic import BaseModel, Field, ConfigDict
from typing import Literal


class SupportAnalysis(BaseModel):

    model_config = ConfigDict(extra="forbid")

    intent: Literal[
        "account_closure",
        "transaction_issue",
        "account_access",
        "fraud_report",
        "general_query"
    ] = Field(description="Category of customer request")

    risk: Literal[
        "low",
        "medium",
        "high"
    ] = Field(description="Risk level")

    priority: Literal[
        "low",
        "normal",
        "urgent"
    ] = Field(description="Request priority")

    amount: float | None = Field(
        default=None,
        gt=0,
        description="Transaction amount if mentioned"
    )

    currency: str | None = Field(
        default=None,
        description="Currency if mentioned, such as INR or USD"
    )
    

class TokenMetadata(BaseModel):
    input_tokens: int
    output_tokens: int
    total_tokens: int


class IngestionResponse(BaseModel):
    analysis: SupportAnalysis
    token_metadata: TokenMetadata

