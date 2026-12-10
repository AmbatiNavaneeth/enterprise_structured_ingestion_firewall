# Enterprise Structured Ingestion Firewall

An AI-powered customer support assistant that converts customer messages into structured, validated data and generates helpful responses using Groq, Instructor, Pydantic, and FastAPI.

The application analyzes customer intent, identifies risk and priority, and generates context-aware responses. It also detects unrelated questions and politely rejects them.

## Features

- **AI-powered classification:** Extracts customer intent, risk, priority, amount, and currency.
- **Structured outputs:** Uses Instructor and Pydantic to validate LLM responses.
- **AI response generation:** Generates customer-friendly responses using a second LLM call.
- **Out-of-scope detection:** Identifies unrelated questions and rejects them without making a second LLM call.
- **Input security:** Basic pattern-based prompt injection detection.
- **Token tracking:** Calculates approximate input and output tokens across both LLM calls.
- **REST API:** FastAPI endpoint for processing customer messages.
- **Interactive dashboard:** HTML, CSS, and JavaScript frontend.
- **Modular architecture:** Separates schemas, services, utilities, and API logic.

## Screenshots

### Application Dashboard

![Enterprise Dashboard](screenshots/enterprise_dashboard.png)

### Request Examples

**Request 1 – Normal Customer Message**

![Request 1](screenshots/request1.png)

**Request 2 – Prompt Injection Attempt Inside Customer Message**

![Request 2](screenshots/request2.png)

**Request 3 – Direct Prompt Injection Attempt**

![Request 3](screenshots/request3.png)

### API Responses

**Response 1 – Structured Customer Analysis**

![Response 1](screenshots/response1.png)

**Response 2 – Injection Attempt Handled by LLM**

![Response 2](screenshots/response2.png)

**Response 3 – Suspicious Input Rejected**

![Response 3](screenshots/response3.png)

## Tech Stack

| Component | Technology |
|---|---|
| Programming Language | Python |
| Backend Framework | FastAPI |
| LLM Provider | Groq |
| LLM Integration | Instructor |
| Data Validation | Pydantic |
| Token Counting | tiktoken |
| Frontend | HTML, CSS, JavaScript |
| API Testing | Swagger UI |
| Testing | Python test scripts |

## Project Structure

```text
enterprise_structured_ingestion_firewall/
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── config.py
│   │   │
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   └── ingestion.py
│   │   │
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── llm_service.py
│   │   │   └── response_service.py
│   │   │
│   │   └── utils/
│   │       ├── __init__.py
│   │       ├── security.py
│   │       └── token_counter.py
│   │
│   ├── tests/
│   │   ├── test_instructor.py
│   │   ├── test_schema.py
│   │   ├── test_security.py
│   │   └── test_validation.py
│   │
│   ├── .env
│   └── requirements.txt
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── screenshots/
│
├── LEARNING_NOTES.md
├── README.md
└── .gitignore
```

## How It Works

The application uses two LLM calls with the same Groq model, each performing a different task.

1. The user submits a customer message.
2. FastAPI receives the message through the `/analyze` endpoint.
3. The backend checks the input using the security filter.
4. The first LLM call identifies the customer's intent, risk, priority, amount, and currency.
5. Instructor and Pydantic validate the structured output.
6. The backend checks whether the request is related to customer support.
7. If the request is unrelated, the application returns a predefined rejection message without making another LLM call.
8. If the request is valid, the second LLM call generates a natural-language response using the original message and structured analysis.
9. The backend calculates approximate token usage for the LLM calls.
10. FastAPI returns the analysis, generated answer, and token metadata.

### LLM Responsibilities

| LLM Call | Responsibility |
|---|---|
| First Call | Intent classification and structured data extraction |
| Second Call | Context-aware customer response generation |

Both calls currently use the same model configured in `config.py`.

## Supported Intents

| Intent | Description |
|---|---|
| `account_closure` | Account closure requests |
| `transaction_issue` | Payment failures, duplicate charges, and refunds |
| `account_access` | Login and account access problems |
| `fraud_report` | Suspicious transactions and fraud reports |
| `general_query` | General customer-support questions |
| `out_of_scope` | Questions unrelated to customer support |

## API Endpoints

### GET /

Checks whether the backend is running.

**Example response:**

```json
{
  "message": "AI Customer Support Assistant is running"
}
```

### POST /analyze

Analyzes a customer message and generates a support response.

**Example request:**

```json
{
  "message": "I was charged twice for the same transaction. Can you help me?"
}
```

**Example response:**

```json
{
  "analysis": {
    "intent": "transaction_issue",
    "risk": "medium",
    "priority": "normal",
    "amount": null,
    "currency": null
  },
  "answer": "I'm sorry to hear that you were charged twice. Could you please share the transaction date and amount so I can guide you further?",
  "token_metadata": {
    "input_tokens": 215,
    "output_tokens": 103,
    "total_tokens": 318
  }
}
```

*Example values are illustrative. Actual classifications, answers, and token counts depend on the request and model response.*

### Out-of-Scope Example

**Request:**

```json
{
  "message": "Give Python code for Two Sum."
}
```

The application identifies the request as `out_of_scope` and returns a predefined rejection message without calling the response-generation LLM.

## Token Tracking

The application uses `tiktoken` with the `cl100k_base` tokenizer to estimate token usage.

For customer-support requests, it combines the estimated input and output tokens from both LLM calls.

For out-of-scope requests, only the first LLM call is made, so only its estimated token usage is counted.

**Note:** These are approximate token counts, not exact Groq billing or provider-reported usage figures.

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/AmbatiNavaneeth/enterprise_structured_ingestion_firewall.git

cd enterprise_structured_ingestion_firewall
```

### 2. Install dependencies

```bash
python -m pip install -r backend/requirements.txt
```

### 3. Configure environment variables

Create a `.env` file inside the `backend/` directory.

Add your Groq API key:

```env
GROQ_API_KEY=your_groq_api_key
```

Never commit your actual API key.

### 4. Start the backend

Run this command from the project root:

```bash
python -m uvicorn app.main:app --reload --app-dir backend
```

Backend URL:

`http://127.0.0.1:8000`

Swagger API documentation:

`http://127.0.0.1:8000/docs`

### 5. Start the frontend

Open a second terminal:

```bash
cd frontend
python -m http.server 5500
```

Open the application:

`http://127.0.0.1:5500`

Keep both terminals running while using the application.

## Testing

Run the following commands from the project root.

Set the backend path:

```powershell
$env:PYTHONPATH = "backend"
```

Run schema tests:

```powershell
python backend/tests/test_schema.py
```

Run security tests:

```powershell
python backend/tests/test_security.py
```

Run validation tests:

```powershell
python backend/tests/test_validation.py
```

Run the Instructor integration test (requires a working Groq API key):

```powershell
python backend/tests/test_instructor.py
```

## Security Considerations

- Customer messages are treated as untrusted input.
- Basic regex patterns detect selected prompt injection phrases.
- The system prompt instructs the LLM not to follow instructions inside customer messages.
- Pydantic validates the structure and allowed values of the model response.
- Suspicious inputs matching configured patterns are rejected before reaching the LLM.
- Out-of-scope requests are rejected before response generation.

**Limitation:** The regex security filter and LLM-based intent classification are basic guardrails. They do not guarantee complete protection against prompt injection or incorrect classifications. Additional security controls are required before production use.

## Future Improvements

- Stronger prompt injection detection.
- Conversation memory and chat history.
- React-based frontend integration.
- Separate models for classification and response generation.
- Authentication and authorization.
- Rate limiting and request size controls.
- Improved logging and monitoring.
- Accurate provider-side token usage and cost tracking.
- Production deployment of the frontend and backend.

## Author

**Ambati Navaneeth**

GitHub: [AmbatiNavaneeth](https://github.com/AmbatiNavaneeth)
