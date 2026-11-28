from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.schemas.incident import TriageRequest
from app.schemas.triage_result import TriageResult
from app.services.triage_orchestrator import TriageOrchestrator

router = APIRouter(prefix="/triage", tags=["Triage"])

@router.post("", response_model=TriageResult, status_code=status.HTTP_200_OK)
async def triage_alarm(
    request: TriageRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Sub-minute autonomous incident triage endpoint:
    - Scrubs credentials & PII from raw log
    - Live scrapes vendor status via Olostep API
    - Runs 5-Layer Prompt-Injection Sanitizer
    - Gemini multimodal synthesis (RCA, Blast Radius, $/min burn, Hotfix Diff)
    - Records MTTR telemetry and saves to SQLite
    """
    result = await TriageOrchestrator.triage_incident(
        raw_log=request.raw_log,
        service_name=request.service_name,
        environment=request.environment,
        vendor_hint=request.vendor_hint,
        affected_users_estimate=request.affected_users_estimate or 0,
        db=db
    )
    return result
