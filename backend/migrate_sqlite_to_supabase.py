
import sqlite3
from pathlib import Path
from datetime import datetime

from app.database import get_connection


SQLITE_DB = Path(__file__).resolve().parent / "chat_history.db"


def convert_timestamp(value):
    if value is None:
        return None
    return datetime.fromisoformat(value)


def migrate():
    if not SQLITE_DB.exists():
        raise FileNotFoundError("SQLite database not found.")

    # Read existing SQLite data
    sqlite_connection = sqlite3.connect(SQLITE_DB)
    sqlite_connection.row_factory = sqlite3.Row

    conversations = sqlite_connection.execute("""
        SELECT id, title, created_at, updated_at
        FROM conversations
        ORDER BY created_at ASC
    """).fetchall()

    messages = sqlite_connection.execute("""
        SELECT conversation_id, role, content, created_at
        FROM messages
        ORDER BY id ASC
    """).fetchall()

    sqlite_connection.close()

    print(f"SQLite conversations: {len(conversations)}")
    print(f"SQLite messages: {len(messages)}")

    # Connect to Supabase
    pg_connection = get_connection()

    try:
        cursor = pg_connection.cursor()

        # Prevent accidental duplicate migration
        cursor.execute("SELECT COUNT(*) FROM conversations")
        existing_conversations = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM messages")
        existing_messages = cursor.fetchone()[0]

        if existing_conversations or existing_messages:
            raise RuntimeError(
                "Supabase tables are not empty. Migration stopped."
            )

        # Migrate conversations
        for conversation in conversations:
            cursor.execute(
                """
                INSERT INTO conversations
                    (id, title, created_at, updated_at)
                VALUES (%s, %s, %s, %s)
                """,
                (
                    conversation["id"],
                    conversation["title"],
                    convert_timestamp(conversation["created_at"]),
                    convert_timestamp(conversation["updated_at"])
                )
            )

        # Migrate messages in original order
        for message in messages:
            cursor.execute(
                """
                INSERT INTO messages
                    (conversation_id, role, content, created_at)
                VALUES (%s, %s, %s, %s)
                """,
                (
                    message["conversation_id"],
                    message["role"],
                    message["content"],
                    convert_timestamp(message["created_at"])
                )
            )

        pg_connection.commit()

        print("\nMigration completed successfully!")

        cursor.execute("SELECT COUNT(*) FROM conversations")
        print("Supabase conversations:", cursor.fetchone()[0])

        cursor.execute("SELECT COUNT(*) FROM messages")
        print("Supabase messages:", cursor.fetchone()[0])

    except Exception:
        pg_connection.rollback()
        raise

    finally:
        pg_connection.close()


if __name__ == "__main__":
    migrate()
