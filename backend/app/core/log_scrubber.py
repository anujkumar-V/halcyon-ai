import re
from typing import Tuple, Dict

class ZeroTrustLogScrubber:
    """
    Zero-Trust Log Scrubber
    Detects and redacts sensitive credentials, JWTs, API tokens, passwords,
    database connection strings, emails, and private IP addresses from raw logs
    before sending any data to external LLMs.
    """

    PATTERNS: Dict[str, Tuple[re.Pattern, str]] = {
        # JWT Bearer tokens
        "jwt_bearer": (
            re.compile(r"Bearer\s+eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+", re.IGNORECASE),
            "Bearer [REDACTED_JWT]"
        ),
        # Standalone JWT
        "raw_jwt": (
            re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b"),
            "[REDACTED_JWT]"
        ),
        # Stripe API Keys (Live & Test)
        "stripe_key": (
            re.compile(r"\b(sk|pk|rk)_(live|test)_[0-9a-zA-Z]+\b"),
            "[REDACTED_STRIPE_KEY]"
        ),
        # AWS Access Key ID
        "aws_access_key": (
            re.compile(r"\bAKIA[0-9A-Z]{16}\b"),
            "[REDACTED_AWS_KEY]"
        ),
        # GitHub Personal Access Tokens
        "github_token": (
            re.compile(r"\bgh[pousr]_[A-Za-z0-9_]{36,}\b"),
            "[REDACTED_GITHUB_TOKEN]"
        ),
        # Google API Key
        "google_api_key": (
            re.compile(r"\bAIza[0-9A-Za-z-_]{35}\b"),
            "[REDACTED_GOOGLE_API_KEY]"
        ),
        # Database URIs with credentials
        "db_connection_uri": (
            re.compile(r"(postgres|postgresql|mysql|mongodb|redis|amqp):\/\/[^:\s]+:[^@\s]+@[^\s\/]+", re.IGNORECASE),
            "[REDACTED_DB_CONNECTION_STRING]"
        ),
        # Key-Value Passwords & Secrets
        "password_kv": (
            re.compile(r"(?i)\b(password|passwd|pwd|secret|api_key|apikey|auth_token)\s*([:=])\s*['\"]?([^\s,;'\"]{4,})['\"]?"),
            r"\1\2[REDACTED_SECRET]"
        ),
        # Authorization Header values (Basic, Token, etc.)
        "auth_header": (
            re.compile(r"(?i)Authorization:\s*(Basic|Token)\s+[A-Za-z0-9+/=]+"),
            r"Authorization: \1 [REDACTED_AUTH_TOKEN]"
        ),
        # Email Addresses (PII)
        "email_pii": (
            re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,7}\b"),
            "[REDACTED_EMAIL]"
        ),
        # Private IPv4 ranges
        "private_ip": (
            re.compile(r"\b(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})\b"),
            "[REDACTED_INTERNAL_IP]"
        )
    }

    @classmethod
    def scrub(cls, raw_log: str) -> Tuple[str, int]:
        """
        Scrubs secrets and PII from raw_log.
        Returns:
            (scrubbed_log, total_redactions_count)
        """
        if not raw_log:
            return "", 0

        scrubbed = raw_log
        total_redactions = 0

        for pattern_name, (pattern, replacement) in cls.PATTERNS.items():
            matches = pattern.findall(scrubbed)
            if matches:
                total_redactions += len(matches)
                scrubbed = pattern.sub(replacement, scrubbed)

        return scrubbed, total_redactions

    @classmethod
    def contains_unredacted_secrets(cls, text: str) -> bool:
        """
        Audit validation helper: checks if unredacted high-risk secrets remain.
        """
        for pattern_name in ["jwt_bearer", "raw_jwt", "stripe_key", "aws_access_key", "github_token", "google_api_key"]:
            pattern, _ = cls.PATTERNS[pattern_name]
            if pattern.search(text):
                return True
        return False
