# Enterprise Structured Ingestion Firewall

### Nexora AI – Intelligent Customer Conversations

An AI-powered customer support assistant built step by step through multiple development phases using FastAPI, Groq, Instructor, Pydantic, Python, React and Supabase.

The goal is to build a secure AI system that understands customer messages, extracts structured information, generates helpful responses, maintains conversation memory and gradually gains more advanced AI capabilities.

## Project Progress

| Phase | Description | Status |
|---|---|---|
| Phase 1 | Structured Ingestion & Input Security | Completed |
| Phase 2 | AI Customer Support Workflow | Completed |
| Phase 3 | Conversation Memory | Completed |
| Phase 4 | Frontend Development & Cloud Deployment | Completed |
| Phase 5 onwards | Advanced AI Capabilities | Upcoming |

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

## Phase 3 – Conversation Memory

**Goal:** Enable the AI assistant to remember previous messages and maintain context across conversations.

### Features

- Persistent conversation storage using Supabase PostgreSQL.
- Separate conversations and messages tables.
- Automatic conversation creation.
- Saving customer and AI messages.
- Retrieving previous conversation messages.
- Context-aware follow-up responses.
- Loading previous conversations.
- Retrieving the last 12 messages as context for LLM calls.

### Workflow

1. Customer submits a message.
2. The backend identifies an existing conversation or creates a new one.
3. Previous conversation messages are retrieved from Supabase.
4. The current customer message is saved.
5. Conversation history is passed to the LLM for contextual analysis.
6. The AI generates a response using the current message and previous context.
7. The AI response is saved in the database.
8. The response is returned to the frontend.

### Database Structure

**Conversations Table**

Stores conversation information.

- Conversation ID
- Conversation title
- Created timestamp
- Updated timestamp

**Messages Table**

Stores individual conversation messages.

- Message ID
- Conversation ID
- Message role (user or assistant)
- Message content
- Created timestamp

### Concepts Learned

- PostgreSQL
- Supabase
- Database integration with FastAPI
- SQL queries
- Foreign key relationships
- Persistent conversation memory
- Context management
- Conversation history retrieval

---

## Phase 4 – Frontend Development & Cloud Deployment

**Goal:** Transform the backend prototype into a complete web application and make it accessible online.

The application was rebranded as **Nexora AI – Intelligent Customer Conversations.**

### Frontend Development

Built a new React application using Vite.

**1. Landing Page**

- Premium SaaS-style landing page.
- Nexora AI branding and product introduction.
- Animated hero section.
- Navigation and call-to-action sections.
- Entry point to the AI customer support workspace.

**2. Chat Workspace**

- Three-column chat interface.
- Conversation sidebar for accessing previous conversations.
- Central chat area for customer and AI interactions.
- AI Insights panel displaying relevant information.
- Message composer fixed at the bottom.
- Scrollable message section.
- Integration with the FastAPI backend.

### Backend Deployment

Deployed the FastAPI application using Render.

- Hosted FastAPI backend.
- Configured production environment variables.
- Connected Supabase PostgreSQL.
- Configured CORS for the deployed frontend.
- Exposed REST API endpoints.

### Frontend Deployment

Deployed the React application using Vercel.

- Production React build using Vite.
- Configured production backend API URL.
- Configured client-side routing using Vercel rewrites.
- Connected GitHub for automatic deployments.

### Database Deployment

Used Supabase PostgreSQL as the hosted database.

- Persistent conversation storage.
- Database connectivity from Render.
- Conversation and message retrieval.

### Live Application

**Nexora AI – Intelligent Customer Conversations**

- Frontend: https://nexora-ai-wheat-tau.vercel.app
- Backend: https://nexora-ai-backend-u6lb.onrender.com

### Production Testing

Verified the following:

- Frontend loads through the production URL.
- Chat interface communicates with the deployed backend.
- AI generates customer support responses.
- Out-of-scope requests are rejected.
- Conversation history is stored in Supabase.
- Follow-up questions use previous conversation context.
- Frontend and backend communicate successfully through CORS.

### Concepts Learned

- React and Vite
- React Router
- Frontend and backend integration
- Environment variables
- Git and GitHub deployment workflow
- Vercel
- Render
- Supabase cloud database
- CORS configuration
- Production debugging and testing

---

## Screenshots

### Phase 1 – Application Dashboard

![Enterprise Dashboard](screenshots/enterprise_dashboard.png)

### Phase 1 – Request Examples

**Request 1 – Normal Customer Message**

![Request 1](screenshots/request1.png)

**Request 2 – Prompt Injection Attempt Inside Customer Message**

![Request 2](screenshots/request2.png)

**Request 3 – Direct Prompt Injection Attempt**

![Request 3](screenshots/request3.png)

### Phase 1 – API Responses

**Response 1 – Structured Customer Analysis**

![Response 1](screenshots/response1.png)

**Response 2 – Injection Attempt Handled by LLM**

![Response 2](screenshots/response2.png)

**Response 3 – Suspicious Input Rejected**

![Response 3](screenshots/response3.png)

### Phase 4 – Nexora AI Landing Page

<p align="center">
  <img src="./screenshots/landingpage.png" width="100%" alt="Nexora AI Landing Page"/>
  <img src="./screenshots/landingpage2.png" width="100%" alt="Nexora AI Landing Page - Section 2"/>
</p>

### Phase 4 – Nexora AI Chat Workspace

<p align="center">
  <img src="./screenshots/chat.png" width="100%" alt="Nexora AI Chat Workspace"/>
</p>

## Tech Stack

| Component | Technology |
|---|---|
| Programming Language | Python |
| Backend Framework | FastAPI |
| LLM Provider | Groq |
| LLM Integration | Instructor |
| Data Validation | Pydantic |
| Token Counting | tiktoken |
| Frontend | React.js |
| Frontend Build Tool | Vite |
| Styling | CSS |
| Database | Supabase PostgreSQL |
| Database Driver | pg8000 |
| API Testing | Swagger UI / REST APIs |
| Testing | Python test scripts |
| Version Control | Git and GitHub |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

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
│   │   ├── database.py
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
│   ├── migrate_sqlite_to_supabase.py
│   ├── .env
│   └── requirements.txt
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── nexora-frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── Chat.jsx
│   │   ├── App.css
│   │   ├── Chat.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── public/
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── .env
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

### GET /conversations

Retrieves the available conversation history.

### GET /conversations/{conversation_id}/messages

Retrieves messages belonging to a particular conversation.

### POST /analyze

Analyzes a customer message and generates a support response.

**Example request:**

```json
{
  "message": "I was charged twice for the same transaction. Can you help me?",
  "conversation_id": null
}
```

**Example response:**

```json
{
  "conversation_id": "example-conversation-id",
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
  "message": "Give Python code for Two Sum.",
  "conversation_id": null
}
```

The application identifies the request as `out_of_scope` and returns a predefined rejection message without calling the response-generation LLM.

---

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/AmbatiNavaneeth/enterprise_structured_ingestion_firewall.git

cd enterprise_structured_ingestion_firewall
```

### 2. Backend Setup

```bash
python -m venv venv
```

Activate the virtual environment.

**Windows:**

```powershell
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r backend/requirements.txt
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `backend/` directory.

```env
GROQ_API_KEY=your_groq_api_key
DATABASE_URL=your_supabase_postgresql_connection_url
```

Never commit actual API keys or database credentials.

### 4. Start the Backend

Run this command from the project root:

```bash
python -m uvicorn app.main:app --reload --app-dir backend
```

Backend URL:

`http://127.0.0.1:8000`

Swagger API documentation:

`http://127.0.0.1:8000/docs`

### 5. Start the Original Frontend (Phase 1)

Open another terminal:

```bash
cd frontend
python -m http.server 5500
```

Open:

`http://127.0.0.1:5500`

### 6. Start the Nexora AI React Frontend (Phase 4)

Open another terminal from the project root:

```bash
cd nexora-frontend
npm install
```

Create a `.env` file inside `nexora-frontend/`:

```env
VITE_API_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

Keep the backend and the frontend terminals running while using the application.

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

**Current limitation:** Authentication and user-specific conversation isolation have not yet been implemented. Conversation history is currently shared across users. The regex security filter and LLM-based intent classification are basic guardrails and do not guarantee complete protection against prompt injection or incorrect classifications.

Additional security controls are required before public multi-user production use.

---

## Upcoming Development

- User authentication and authorization.
- User-specific conversation ownership and isolation.
- Stronger prompt injection detection.
- Separate models for classification and response generation.
- Advanced AI capabilities.
- Improved logging and monitoring.
- Accurate provider-side token usage and cost tracking.
- Rate limiting and request size controls.
- Advanced analytics and monitoring dashboard.

---

## Author

**Navaneeth Ambati**

B.Tech – Information Technology | 2026 Graduate

GitHub: [AmbatiNavaneeth](https://github.com/AmbatiNavaneeth)

---

*Built step by step as part of an 8-week AI engineering learning journey.*