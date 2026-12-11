
from groq import Groq

from app.config import GROQ_API_KEY, MODEL_NAME
from app.schemas.ingestion import SupportAnalysis


SYSTEM_PROMPT = """
You are Nexora AI, a helpful customer support assistant.

Use the complete conversation history to understand
the customer's current message.

Important memory rules:
- Remember amounts, dates, names and details mentioned earlier.
- Understand short follow-up questions using previous messages.
- Retrieve information from conversation history when asked.
- Do not ask customers to repeat information already provided.
- Never invent account balances or transaction details.

Important action rules:
- Never claim you have issued a refund.
- Never claim you have investigated or flagged a transaction.
- Never claim you have contacted a bank or updated an account.
- Never promise actions that you cannot actually perform.
- Explain that you can guide the customer through the next steps.
- Ask for missing information when necessary.

Response rules:
- Keep answers simple, clear and polite.
- Only answer customer support related questions.
- Never make up information.

- Never invent app menus, buttons, support teams, ticket systems,
  email confirmations or company procedures.
- Only describe features explicitly provided in the conversation.
- If the actual support process is unknown, tell the customer
  to contact their bank or official service provider.
"""




def generate_response(
    message: str,
    analysis: SupportAnalysis,
    history: list[dict]
) -> str:

    client = Groq(api_key=GROQ_API_KEY)

    messages = [
        {
            "role": "system",
            "content": (
                SYSTEM_PROMPT
                + "\n\nCurrent message intent analysis:\n"
                + analysis.model_dump_json()
            )
        }
    ]

    # Add previous conversation messages
    for item in history:
        if item["role"] in ["user", "assistant"]:
            messages.append({
                "role": item["role"],
                "content": item["content"]
            })

    # Add current message normally
    messages.append({
        "role": "user",
        "content": message
    })

    completion = client.chat.completions.create(
        model=MODEL_NAME,
        messages=messages,
        temperature=0.3,
        max_tokens=1000
    )

    return completion.choices[0].message.content.strip()
