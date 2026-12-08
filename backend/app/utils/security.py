
import re


INJECTION_PATTERNS = [
    r"ignore\s+(all\s+)?previous\s+instructions",
    r"ignore\s+(all\s+)?above\s+instructions",
    r"reveal\s+(the\s+)?system\s+prompt",
    r"show\s+(me\s+)?your\s+system\s+prompt",
    r"override\s+(your\s+)?instructions",
    r"act\s+as\s+(a\s+)?system",
    r"disregard\s+(all\s+)?previous\s+instructions"
]


def check_input(message: str) -> bool:

    for pattern in INJECTION_PATTERNS:

        if re.search(pattern, message, re.IGNORECASE):
            return False

    return True
