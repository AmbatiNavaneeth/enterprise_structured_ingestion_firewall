
import os
from pathlib import Path

import instructor
from groq import Groq
from dotenv import load_dotenv


# Load environment variables from backend/.env
BACKEND_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BACKEND_DIR / ".env")

# Get Groq API key
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY is missing in backend/.env")

# Initialize Instructor with Groq
client = instructor.from_groq(
    Groq(api_key=GROQ_API_KEY),
    mode=instructor.Mode.JSON
)

MODEL_NAME = "openai/gpt-oss-20b"
