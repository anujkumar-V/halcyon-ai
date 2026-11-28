from sqlalchemy import Column, String, Float, DateTime, Integer, ForeignKey
from sqlalchemy.sql import func
from app.core.database import Base

class EvidenceMetric(Base):
    __tablename__ = "evidence_metrics"

    id = Column(String(64), primary_key=True, index=True)
    incident_id = Column(String(64), ForeignKey("incidents.id", ondelete="CASCADE"), unique=True, nullable=False)
    ai_triage_latency_seconds = Column(Float, nullable=False)
    human_baseline_seconds = Column(Float, default=2520.0, nullable=False) # 42 mins
    time_saved_seconds = Column(Float, nullable=False)
    revenue_saved_usd = Column(Float, default=0.0, nullable=False)
    verification_passed = Column(Integer, default=1, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
