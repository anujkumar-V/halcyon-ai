import pytest
from app.services.olostep_service import OlostepService

def test_detect_vendor():
    log1 = "ConnectionError: api.stripe.com:443 timed out after 30s"
    assert OlostepService.detect_vendor(log1) == "stripe"

    log2 = "AWS S3 endpoint 503 SlowDown: Bucket exceeded rate limit"
    assert OlostepService.detect_vendor(log2) == "aws"

    log3 = "OpenAI API rate limit exceeded on gpt-4 endpoint"
    assert OlostepService.detect_vendor(log3) == "openai"

    log4 = "NullPointerException at com.internal.service.AuthHandler.java:42"
    assert OlostepService.detect_vendor(log4) is None

@pytest.mark.asyncio
async def test_scrape_vendor_status_fallback():
    status = await OlostepService.scrape_vendor_status("stripe")
    assert status["vendor_name"] == "Stripe"
    assert "stripe.com" in status["status_page_url"]
    assert "is_outage_detected" in status
    assert len(status["scraped_summary"]) > 0
