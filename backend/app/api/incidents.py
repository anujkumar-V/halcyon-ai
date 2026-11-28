from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from typing import Optional
from datetime import timezone
import json

from app.core.database import get_db
from app.models.incident import Incident, BlastRadius, RevenueBurn
from app.models.metric import EvidenceMetric
from app.schemas.incident import IncidentListResponse, IncidentListItem

router = APIRouter(prefix="/incidents", tags=["Incidents"])

@router.get("", response_model=IncidentListResponse)
async def list_incidents(
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    classification: Optional[str] = Query(default=None),
    severity: Optional[str] = Query(default=None),
    db: AsyncSession = Depends(get_db)
):
    """
    Returns paginated list of historical on-call incidents.
    """
    query = select(Incident)
    count_query = select(func.count(Incident.id))

    if classification:
        query = query.where(Incident.classification == classification)
        count_query = count_query.where(Incident.classification == classification)
    if severity:
        query = query.where(Incident.severity == severity)
        count_query = count_query.where(Incident.severity == severity)

    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    query = query.order_by(desc(Incident.created_at)).offset(offset).limit(limit)
    result = await db.execute(query)
    incidents = result.scalars().all()

    items = []
    for inc in incidents:
        # Fetch related revenue burn and metric
        rev_q = await db.execute(select(RevenueBurn).where(RevenueBurn.incident_id == inc.id))
        rev = rev_q.scalar_one_or_none()
        burn_rate = rev.burn_rate_per_minute if rev else 0.0

        met_q = await db.execute(select(EvidenceMetric).where(EvidenceMetric.incident_id == inc.id))
        met = met_q.scalar_one_or_none()
        latency = met.ai_triage_latency_seconds if met else 4.0

        created_at_tz = (
            inc.created_at.replace(tzinfo=timezone.utc)
            if inc.created_at and inc.created_at.tzinfo is None
            else inc.created_at
        )

        items.append(IncidentListItem(
            incident_id=inc.id,
            title=inc.title,
            service_name=inc.service_name,
            severity=inc.severity,
            classification=inc.classification,
            confidence_score=inc.confidence_score,
            burn_rate_per_minute=burn_rate,
            ai_triage_latency_seconds=latency,
            created_at=created_at_tz
        ))

    return IncidentListResponse(
        total=total,
        limit=limit,
        offset=offset,
        items=items
    )

@router.get("/{incident_id}")
async def get_incident(incident_id: str, db: AsyncSession = Depends(get_db)):
    """
    Returns complete incident details including blast radius, hotfix diff, and comms.
    """
    inc_q = await db.execute(select(Incident).where(Incident.id == incident_id))
    inc = inc_q.scalar_one_or_none()
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")

    blast_q = await db.execute(select(BlastRadius).where(BlastRadius.incident_id == incident_id))
    blast = blast_q.scalar_one_or_none()

    rev_q = await db.execute(select(RevenueBurn).where(RevenueBurn.incident_id == incident_id))
    rev = rev_q.scalar_one_or_none()

    met_q = await db.execute(select(EvidenceMetric).where(EvidenceMetric.incident_id == incident_id))
    met = met_q.scalar_one_or_none()

    return {
        "incident_id": inc.id,
        "title": inc.title,
        "service_name": inc.service_name,
        "environment": inc.environment,
        "severity": inc.severity,
        "classification": inc.classification,
        "confidence_score": inc.confidence_score,
        "scrubbed_log": inc.error_log_scrubbed,
        "vendor_evidence": {
            "vendor_name": inc.vendor_name or "None",
            "status_page_url": inc.vendor_status_url,
            "scraped_summary": inc.vendor_scraped_summary or "No vendor issue detected."
        },
        "blast_radius": {
            "affected_services": json.loads(blast.affected_services) if blast else [],
            "affected_endpoints": json.loads(blast.affected_endpoints) if blast else [],
            "affected_users_estimate": blast.affected_users_estimate if blast else 0,
            "severity_level": blast.severity_level if blast else inc.severity,
            "dependency_chain": json.loads(blast.dependency_chain) if blast and blast.dependency_chain else []
        },
        "revenue_burn": {
            "burn_rate_per_minute": rev.burn_rate_per_minute if rev else 0.0,
            "currency": rev.currency if rev else "USD",
            "tier_weight": rev.tier_weight if rev else "STANDARD",
            "calculation_rationale": rev.calculation_rationale if rev else "",
            "total_burn_estimated": rev.total_burn_estimated if rev else 0.0
        },
        "root_cause_analysis": inc.root_cause_analysis,
        "hotfix": {
            "diff": inc.hotfix_diff or "",
            "rollback_command": inc.rollback_command or "git revert HEAD --no-edit",
            "is_automated_rollback_safe": True
        },
        "communications": {
            "slack_update": inc.slack_update or "",
            "public_status_notice": inc.public_status_notice or ""
        },
        "mttr_metrics": {
            "ai_triage_latency_seconds": met.ai_triage_latency_seconds if met else 4.0,
            "human_baseline_seconds": met.human_baseline_seconds if met else 2520.0,
            "time_saved_seconds": met.time_saved_seconds if met else 2516.0,
            "estimated_revenue_saved": met.revenue_saved_usd if met else 0.0
        },
        "created_at": inc.created_at
    }
