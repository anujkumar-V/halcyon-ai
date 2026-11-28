from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, timezone
from app.schemas.blast_radius import BlastRadiusSchema
from app.schemas.revenue_burn import RevenueBurnSchema

class VendorEvidence(BaseModel):
    vendor_name: str = "Unknown"
    status_page_url: Optional[str] = None
    is_outage_detected: bool = False
    scraped_summary: str = "No external vendor outage detected."

class HotfixArtifact(BaseModel):
    diff: str = Field(..., description="Unified git diff patch")
    rollback_command: str = Field(default="git revert HEAD --no-edit && git push origin main")
    is_automated_rollback_safe: bool = True

class IncidentCommunications(BaseModel):
    slack_update: str = Field(..., description="Internal SRE/Incident Slack announcement")
    public_status_notice: str = Field(..., description="Customer-facing status page notice")

class MTTRMetrics(BaseModel):
    ai_triage_latency_seconds: float
    human_baseline_seconds: float = 2520.0 # 42 mins
    time_saved_seconds: float
    estimated_revenue_saved: float

class TriageResult(BaseModel):
    incident_id: str
    title: str
    classification: str = Field(..., description="CODE_BUG or VENDOR_OUTAGE")
    confidence_score: float = Field(default=0.95, ge=0.0, le=1.0)
    severity: str = Field(default="P1", description="P1, P2, P3, or P4")
    scrubbed_log: str
    vendor_evidence: VendorEvidence
    blast_radius: BlastRadiusSchema
    revenue_burn: RevenueBurnSchema
    root_cause_analysis: str
    hotfix: HotfixArtifact
    communications: IncidentCommunications
    mttr_metrics: MTTRMetrics
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
