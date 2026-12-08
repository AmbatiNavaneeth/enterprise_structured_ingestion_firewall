
import tiktoken

# Initialize tokenizer
encoding = tiktoken.get_encoding("cl100k_base")


def count_tokens(text: str) -> int:
    """Return approximate token count for the given text."""
    return len(encoding.encode(text))


def calculate_token_metadata(input_text: str, output_text: str) -> dict:
    input_tokens = count_tokens(input_text)
    output_tokens = count_tokens(output_text)

    return {
        "input_tokens": input_tokens,
        "output_tokens": output_tokens,
        "total_tokens": input_tokens + output_tokens
    }
