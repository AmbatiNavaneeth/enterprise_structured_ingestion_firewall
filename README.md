# Enterprise Structured Ingestion Firewall

An AI-powered customer support assistant built step by step through multiple development phases using FastAPI, Groq, Instructor, Pydantic and Python.

The goal is to build a secure AI system that understands customer messages, extracts structured information, generates helpful responses and gradually gains more advanced AI capabilities.

## Project Progress

| Phase | Description | Status |
|---|---|---|
| Phase 1 | Structured Ingestion & Input Security | Completed |
| Phase 2 | AI Customer Support Workflow | Completed |
| Phase 3 | Conversation Memory | Planned |
| Phase 4 onwards | Advanced AI Capabilities | Upcoming |

---

## Phase 1 – Structured Ingestion & Input Security

**Goal:** Convert unstructured customer messages into structured and validated JSON data.

### Features

- FastAPI backend for handling customer requests.
- Groq integration for LLM connectivity.
- Instructor for structured LLM outputs.
- Pydantic for validating extracted data.
- Basic regex-based prompt injection detection.
- Token counting using `tiktoken`.
- HTML, CSS and JavaScript frontend.
- REST API integration.

### Workflow

1. Customer submits a message through the frontend.
2. FastAPI receives the request.
3. Security checks inspect the input.
4. Groq processes the customer message.
5. Instructor converts the LLM output into structured data.
6. Pydantic validates the response.
7. Token usage is estimated.
8. The backend returns structured JSON.

### Concepts Learned

- LLM fundamentals
- Prompt engineering
- Structured outputs
- Pydantic validation
- Instructor
- FastAPI
- Prompt injection basics
- Tokenization using tiktoken
- CORS

---

## Phase 2 – AI Customer Support Workflow

**Goal:** Make the application understand customer intent and generate meaningful customer support responses.

### Features

- Customer intent classification.
- Risk and priority identification.
- Extraction of transaction amount and currency.
- Context-aware response generation.
- Out-of-scope request detection.
- Skipping unnecessary LLM calls for unrelated requests.
- Combined token estimation across LLM calls.

### Workflow

The application uses two LLM calls with the same Groq model, but each call performs a different task.

1. Customer submits a support message.
2. The backend checks the input using the security filter.
3. The first LLM call identifies the customer's intent, risk, priority, amount and currency.
4. Instructor and Pydantic validate the structured output.
5. The backend checks whether the request is related to customer support.
6. If the request is unrelated, a predefined rejection message is returned without making the second LLM call.
7. If the request is valid, the second LLM call generates a customer-friendly response using the original message and structured analysis.
8. Token usage is estimated.
9. The API returns the analysis, generated answer and token metadata.

### Supported Intents

| Intent | Description |
|---|---|
| `account_closure` | Account closure requests |
| `transaction_issue` | Payment failures, duplicate charges and refunds |
| `account_access` | Login and account access problems |
| `fraud_report` | Suspicious transactions and fraud reports |
| `general_query` | General customer support questions |
| `out_of_scope` | Questions unrelated to customer support |

### LLM Responsibilities

| LLM Call | Responsibility |
|---|---|
| First Call | Intent classification and structured data extraction |
| Second Call | Context-aware customer response generation |

Both calls currently use the same model configured in `config.py`.

### Token Tracking

- Uses `tiktoken` with the `cl100k_base` tokenizer.
- Estimates input and output tokens.
- Combines estimated usage from both LLM calls.
- Out-of-scope requests only count the first LLM call because the second call is skipped.

**Note:** Token counts are approximate estimates, not exact Groq billing figures.

---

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

---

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

---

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

---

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

*Example values are illustrative. Actual classifications, answers and token counts depend on the request and model response.*

### Out-of-Scope Example

**Request:**

```json
{
  "message": "Give Python code for Two Sum."
}
```

The application identifies the request as `out_of_scope` and returns a predefined rejection message without calling the response-generation LLM.

---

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

---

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

---

## Security Considerations

- Customer messages are treated as untrusted input.
- Basic regex patterns detect selected prompt injection phrases.
- System prompts instruct the LLM not to follow instructions inside customer messages.
- Pydantic validates the structure and allowed values of model responses.
- Suspicious inputs matching configured patterns are rejected before reaching the LLM.
- Out-of-scope requests are rejected before response generation.

**Limitation:** The regex security filter and LLM-based intent classification are basic guardrails. They do not guarantee complete protection against prompt injection or incorrect classifications. Additional security controls are required before production use.

---

## Upcoming Development

- Phase 3 – Conversation memory and chat history.
- React-based frontend integration.
- Stronger prompt injection detection.
- Separate models for classification and response generation.
- Authentication and authorization.
- Rate limiting and request size controls.
- Improved logging and monitoring.
- Accurate provider-side token usage and cost tracking.
- Production deployment of frontend and backend.

---

## Author

**Ambati Navaneeth**

GitHub: [AmbatiNavaneeth](https://github.com/AmbatiNavaneeth)