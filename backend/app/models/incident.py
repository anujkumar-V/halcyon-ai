from sqlalchemy import Column, String, Text, Float, DateTime, Integer, ForeignKey
from sqlalchemy.sql import func
from app.core.database import Base

class Incident(Base):
    __tablename__ = "incidents"

    id = Column(String(64), primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    service_name = Column(String(128), nullable=False)
    environment = Column(String(64), default="production", nullable=False)
    severity = Column(String(32), nullable=False) # P1, P2, P3, P4
    classification = Column(String(32), nullable=False) # CODE_BUG or VENDOR_OUTAGE
    confidence_score = Column(Float, default=0.0, nullable=False)
    
    error_log_raw = Column(Text, nullable=False)
    error_log_scrubbed = Column(Text, nullable=False)
    
    vendor_name = Column(String(128), nullable=True)
    vendor_status_url = Column(String(512), nullable=True)
    vendor_scraped_summary = Column(Text, nullable=True)
    
    root_cause_analysis = Column(Text, nullable=False)
    hotfix_diff = Column(Text, nullable=True)
    rollback_command = Column(String(512), nullable=True)
    
    slack_update = Column(Text, nullable=True)
    public_status_notice = Column(Text, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

class BlastRadius(Base):
    __tablename__ = "blast_radiuses"

    id = Column(String(64), primary_key=True, index=True)
    incident_id = Column(String(64), ForeignKey("incidents.id", ondelete="CASCADE"), unique=True, nullable=False)
    affected_services = Column(Text, nullable=False) # JSON-serialized list
    affected_endpoints = Column(Text, nullable=False) # JSON-serialized list
    affected_users_estimate = Column(Integer, default=0, nullable=False)
    severity_level = Column(String(32), nullable=False)
    dependency_chain = Column(Text, nullable=True) # JSON-serialized list

class RevenueBurn(Base):
    __tablename__ = "revenue_burns"

    id = Column(String(64), primary_key=True, index=True)
    incident_id = Column(String(64), ForeignKey("incidents.id", ondelete="CASCADE"), unique=True, nullable=False)
    burn_rate_per_minute = Column(Float, default=0.0, nullable=False)
    currency = Column(String(10), default="USD", nullable=False)
    tier_weight = Column(String(64), default="STANDARD", nullable=False)
    calculation_rationale = Column(Text, nullable=False)
    total_burn_estimated = Column(Float, default=0.0, nullable=False)
