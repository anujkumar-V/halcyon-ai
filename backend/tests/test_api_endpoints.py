import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_health_endpoint(async_client: AsyncClient):
    resp = await async_client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] in ["healthy", "degraded"]
    assert "database" in data
    assert "integrations" in data

@pytest.mark.asyncio
async def test_triage_flow_and_persistence(async_client: AsyncClient):
    payload = {
        "raw_log": "2026-11-22 03:14:02 ERROR [stripe.charge] StripeConnectionError: Connection to api.stripe.com:443 timed out. Auth: Bearer sk_live_994821a8b9f012c4481. Customer: john.doe@acmecorp.com. Transaction $4,500 failed.",
        "service_name": "payments-worker",
        "environment": "production",
        "vendor_hint": "stripe",
        "affected_users_estimate": 1420
    }
    resp = await async_client.post("/api/triage", json=payload)
    assert resp.status_code == 200
    triage_data = resp.json()
    
    assert triage_data["incident_id"].startswith("inc_")
    assert "sk_live_" not in triage_data["scrubbed_log"]
    assert "john.doe@acmecorp.com" not in triage_data["scrubbed_log"]
    assert "[REDACTED_STRIPE_KEY]" in triage_data["scrubbed_log"]
    assert "[REDACTED_EMAIL]" in triage_data["scrubbed_log"]
    assert triage_data["classification"] in ["VENDOR_OUTAGE", "CODE_BUG"]
    assert triage_data["blast_radius"]["severity_level"] in ["P1", "P2", "P3", "P4"]
    assert triage_data["revenue_burn"]["burn_rate_per_minute"] > 0
    assert triage_data["mttr_metrics"]["time_saved_seconds"] > 0

    # Verify persistence via /api/incidents
    incidents_resp = await async_client.get("/api/incidents")
    assert incidents_resp.status_code == 200
    incidents_data = incidents_resp.json()
    assert incidents_data["total"] >= 1
    assert any(i["incident_id"] == triage_data["incident_id"] for i in incidents_data["items"])

    # Verify metrics via /api/metrics
    metrics_resp = await async_client.get("/api/metrics")
    assert metrics_resp.status_code == 200
    metrics_data = metrics_resp.json()
    assert metrics_data["summary"]["total_incidents_triaged"] >= 1
    assert metrics_data["summary"]["avg_ai_triage_latency_seconds"] > 0
