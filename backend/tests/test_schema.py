from app.schemas.ingestion import SupportAnalysis
result = SupportAnalysis(
    intent="account_closure",
    risk="high",
    priority="urgent",
    amount=None,
    currency=None
)

print("Validation successful!")
print(result.model_dump_json(indent=4))
