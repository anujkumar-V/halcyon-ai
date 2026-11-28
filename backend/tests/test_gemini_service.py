import pytest
from app.services.gemini_service import GeminiService

@pytest.mark.asyncio
async def test_gemini_triage_analysis_structure():
    scrubbed_log = "2026-11-22 03:00:00 ERROR StripeConnectionError: Connection reset by peer at api.stripe.com:443. Auth: Bearer [REDACTED_JWT]"
    vendor_data = {
        "vendor_name": "Stripe",
        "status_page_url": "https://status.stripe.com",
        "is_outage_detected": True,
        "scraped_summary": "Major outage: All API charges degraded."
    }
    sanitized_envelope = "<untrusted_vendor_status_context source='https://status.stripe.com'><![CDATA[Major outage]]></untrusted_vendor_status_context>"

    result = await GeminiService.analyze_incident(
        scrubbed_log=scrubbed_log,
        service_name="payment-gateway",
        environment="production",
        vendor_data=vendor_data,
        sanitized_envelope=sanitized_envelope,
        affected_users_estimate=1200
    )

    assert "title" in result
    assert result["classification"] in ["VENDOR_OUTAGE", "CODE_BUG"]
    assert "blast_radius" in result
    assert "revenue_burn" in result
    assert result["revenue_burn"]["burn_rate_per_minute"] >= 0.0
    assert "root_cause_analysis" in result
    assert "hotfix" in result
    assert "diff" in result["hotfix"]
    assert "rollback_command" in result["hotfix"]
    assert "communications" in result
    assert "slack_update" in result["communications"]
