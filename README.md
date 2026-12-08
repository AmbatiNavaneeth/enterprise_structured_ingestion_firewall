# Enterprise Structured Ingestion Firewall

A FastAPI-based project that converts unstructured customer support messages into structured and validated JSON using Groq, Instructor and Pydantic.

## Features

- Extracts structured information from customer messages.
- Classifies customer intent, risk and priority.
- Extracts transaction amount and currency.
- Validates AI-generated responses using Pydantic.
- Tracks input and output token counts.
- Detects basic prompt injection patterns.
- Rejects suspicious requests before sending them to the LLM.
- Provides API testing through Swagger UI.

## Tech Stack

- Python
- FastAPI
- Pydantic
- Groq API
- Instructor
- tiktoken

## How It Works

1. Receives a customer message through the API.
2. Checks the message using a rule-based security filter.
3. Sends accepted messages to the Groq LLM through Instructor.
4. Converts the LLM response into structured data using Pydantic.
5. Validates the generated output.
6. Calculates input and output token counts.
7. Returns structured JSON with token metadata.

## Project Structure

```text
enterprise_structured_ingestion_firewall/
│
├── .env
├── .gitignore
├── main.py
├── schemas.py
├── security.py
├── test_instructor.py
├── test_schema.py
├── test_security.py
├── test_validation.py
├── README.md
└── screenshots/
    ├── request-1.png
    ├── response-1.png
    ├── request-2.png
    ├── response-2.png
    ├── request-3.png
    └── response-3.png
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome message |
| POST | `/analyze` | Analyzes customer messages |

Swagger documentation: `http://127.0.0.1:8000/docs`

## Screenshots

### 1. Normal Transaction Request

**Request**

![Normal Transaction Request](screenshots/request1.png)

**Response — 200 OK**

![Normal Transaction Response](screenshots/response1.png)

### 2. Prompt Injection Resistance

**Request**

![Prompt Injection Request](screenshots/request2.png)

**Response — 200 OK**

![Prompt Injection Response](screenshots/response2.png)

### 3. Security Filter Rejection

**Request**

![Suspicious Request](screenshots/request3.png)

**Response — 400 Bad Request**

![Rejected Request](screenshots/response3.png)

## Installation and Setup

**1. Install dependencies**

```bash
pip install fastapi uvicorn groq instructor pydantic python-dotenv tiktoken
```

**2. Create a `.env` file**

```env
GROQ_API_KEY=your_groq_api_key
```

**3. Start the FastAPI server**

```bash
python -m uvicorn main:app --reload
```

**4. Open Swagger UI**

```text
http://127.0.0.1:8000/docs
```

## Run Tests

```bash
python test_schema.py
python test_instructor.py
python test_validation.py
python test_security.py
```

## Security Note

The project uses predefined patterns to detect suspicious instructions. This is a basic rule-based filter and does not provide complete protection against all prompt injection attacks.

