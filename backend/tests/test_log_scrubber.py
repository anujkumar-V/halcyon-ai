import pytest
from app.core.log_scrubber import ZeroTrustLogScrubber

def test_scrub_jwt_bearer():
    raw = "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c failed with 401"
    scrubbed, count = ZeroTrustLogScrubber.scrub(raw)
    assert count >= 1
    assert "eyJhbGci" not in scrubbed
    assert "Bearer [REDACTED_JWT]" in scrubbed

def test_scrub_api_keys():
    raw = "Stripe call failed with key sk_live_51Ny8W9L2d9eKx3Z1089123481234901 and AWS key AKIAIOSFODNN7EXAMPLE"
    scrubbed, count = ZeroTrustLogScrubber.scrub(raw)
    assert count >= 2
    assert "sk_live_" not in scrubbed
    assert "[REDACTED_STRIPE_KEY]" in scrubbed
    assert "AKIAIOSFODNN7EXAMPLE" not in scrubbed
    assert "[REDACTED_AWS_KEY]" in scrubbed

def test_scrub_database_credentials():
    raw = "Database connection error: postgres://postgres_admin:SuperSecretPass123!@db.internal.acme.com:5432/payments_db"
    scrubbed, count = ZeroTrustLogScrubber.scrub(raw)
    assert count >= 1
    assert "SuperSecretPass123!" not in scrubbed
    assert "[REDACTED_DB_CONNECTION_STRING]" in scrubbed

def test_scrub_email_pii():
    raw = "Failed transaction for user alice.smith@enterprise.co with billing error."
    scrubbed, count = ZeroTrustLogScrubber.scrub(raw)
    assert count >= 1
    assert "alice.smith@enterprise.co" not in scrubbed
    assert "[REDACTED_EMAIL]" in scrubbed

def test_contains_unredacted_secrets_validator():
    clean_text = "ERROR 500: Database query timeout on /checkout endpoint."
    dirty_text = "ERROR 500: Failed with sk_live_abcdef123456789012345678"
    assert ZeroTrustLogScrubber.contains_unredacted_secrets(clean_text) is False
    assert ZeroTrustLogScrubber.contains_unredacted_secrets(dirty_text) is True
