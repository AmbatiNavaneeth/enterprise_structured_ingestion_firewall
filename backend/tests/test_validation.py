
from pydantic import ValidationError
from app.schemas.ingestion import SupportAnalysis

try:
    result = SupportAnalysis(
        intent="account_closure",
        risk="extreme",       # Invalid value
        priority="urgent",
        amount=None,
        currency=None
    )

    print(result.model_dump_json(indent=4))

except ValidationError as error:
    print("INVALID DATA REJECTED!")
    print(error)

