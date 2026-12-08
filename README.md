# Enterprise Structured Ingestion Firewall

An AI-powered customer message processing system that converts unstructured text into structured, validated JSON using Groq, Instructor, Pydantic, and FastAPI.

The application includes a web-based dashboard where users can submit customer messages, analyze them using an LLM, and view validated structured responses.

## Features

- **AI-powered classification:** Extracts customer intent, risk, priority, amount, and currency.
- **Structured outputs:** Uses Instructor and Pydantic to enforce a defined response schema.
- **Input security:** Basic pattern-based prompt injection detection.
- **Token tracking:** Calculates approximate input and output token counts.
- **REST API:** FastAPI endpoint for processing customer messages.
- **Interactive dashboard:** HTML, CSS, and JavaScript frontend.
- **JSON response:** Displays and allows copying the structured response.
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
│   │   │   └── llm_service.py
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
│   ├── enterprise_dashboard.png
│   ├── request1.png
│   ├── request2.png
│   ├── request3.png
│   ├── response1.png
│   ├── response2.png
│   └── response3.png
│
├── LEARNING_NOTES.md
├── README.md
└── .gitignore
```

## How It Works

1. The user enters a customer message through the frontend.
2. JavaScript sends the message to the FastAPI `/analyze` endpoint.
3. The backend checks the input using the security filter.
4. Instructor sends the message to the Groq LLM.
5. The LLM extracts the required information into the Pydantic schema.
6. Pydantic validates the generated structured response.
7. The backend calculates approximate token usage.
8. FastAPI returns the validated JSON response.
9. The frontend displays the response and provides a copy option.

## API Endpoints

### GET /

Checks whether the backend is running.

**Example response:**

```json
{
  "message": "Enterprise Ingestion Firewall is running"
}
```

### POST /analyze

Processes a customer message and returns structured data.

**Example request:**

```json
{
  "message": "My payment was deducted twice."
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
  "token_metadata": {
    "input_tokens": 120,
    "output_tokens": 35,
    "total_tokens": 155
  }
}
```

*Example values are illustrative. Actual classifications and token counts depend on the request and model response.*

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
- The system prompt instructs the LLM not to follow instructions contained in customer messages.
- Pydantic validates the structure and allowed values of the model response.
- Suspicious inputs matching configured patterns are rejected before reaching the LLM.

**Limitation:** The regex security filter is a basic demonstration and does not provide comprehensive prompt injection protection. Additional security controls are required before production use.

## Future Improvements

- Stronger prompt injection detection.
- Authentication and authorization.
- Rate limiting and request size controls.
- Improved logging and monitoring.
- More comprehensive automated testing.
- Accurate provider-side token usage and cost tracking.
- Production deployment of the frontend and backend.

## Author

**Ambati Navaneeth**

GitHub: [AmbatiNavaneeth](https://github.com/AmbatiNavaneeth)