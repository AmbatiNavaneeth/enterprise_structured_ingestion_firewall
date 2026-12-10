
from groq import Groq

from app.config import GROQ_API_KEY, MODEL_NAME
from app.schemas.ingestion import SupportAnalysis


SYSTEM_PROMPT = """
You are a helpful AI customer support assistant.

Your job is to answer customer support questions clearly
and politely.

Use the customer's original message and the intent analysis
to understand the problem.

Rules:
- Give simple and practical answers.
- Be polite and professional.
- Do not invent transaction or account details.
- Do not claim that you performed any external action.
- If information is missing, ask a relevant question.
- Only answer customer support related questions.
- Politely reject unrelated questions.
"""


def generate_response(
    message: str,
    analysis: SupportAnalysis
) -> str:

    client = Groq(api_key=GROQ_API_KEY)

    completion = client.chat.completions.create(
        model=MODEL_NAME,
        messages=[
            {
                "role": "system",
                "content": SYSTEM_PROMPT
            },
            {
                "role": "user",
                "content": f"""
                Customer Message: {message}

                Intent Analysis:
                {analysis.model_dump_json()}
                """
            }
        ],
        temperature=0.3,
        max_tokens=1000
    )

    return completion.choices[0].message.content.strip()
