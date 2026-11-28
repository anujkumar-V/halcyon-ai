from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class TriageRequest(BaseModel):
    raw_log: str = Field(..., min_length=5, description="Raw error log or stack trace")
    service_name: str = Field(default="core-service", description="Originating service or repo")
    environment: str = Field(default="production", description="Environment: production, staging, etc.")
    vendor_hint: Optional[str] = Field(default=None, description="Optional vendor hint e.g. stripe, aws, openai, cloudflare")
    affected_users_estimate: Optional[int] = Field(default=0, ge=0)

class IncidentListItem(BaseModel):
    incident_id: str
    title: str
    service_name: str
    severity: str
    classification: str
    confidence_score: float
    burn_rate_per_minute: float
    ai_triage_latency_seconds: float
    created_at: datetime

class IncidentListResponse(BaseModel):
    total: int
    limit: int
    offset: int
    items: List[IncidentListItem]
