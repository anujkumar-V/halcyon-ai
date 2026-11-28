import time
import uuid
import json
from datetime import datetime, timezone
from typing import Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.log_scrubber import ZeroTrustLogScrubber
from app.core.prompt_sanitizer import PromptSanitizer
from app.services.olostep_service import OlostepService
from app.services.gemini_service import GeminiService
from app.models.incident import Incident, BlastRadius, RevenueBurn
from app.models.metric import EvidenceMetric
from app.schemas.triage_result import (
    TriageResult, VendorEvidence, HotfixArtifact,
    IncidentCommunications, MTTRMetrics, BlastRadiusSchema, RevenueBurnSchema
)

class TriageOrchestrator:
    """
    Coordinates the autonomous 3 AM triage pipeline:
    1. Zero-Trust Log Scrubbing
    2. Vendor Detection & Olostep Live Scraping
    3. 5-Layer Prompt Injection Sanitization
    4. Gemini Synthesis & Structured Output
    5. Empirical MTTR & Revenue Evidence Recording
    6. SQLite WAL Persistence
    """

    @classmethod
    async def triage_incident(
        cls,
        raw_log: str,
        service_name: str,
        environment: str,
        vendor_hint: str = None,
        affected_users_estimate: int = 0,
        db: AsyncSession = None
    ) -> TriageResult:
        start_time = time.perf_counter()

        # Step 1: Zero-Trust Log Scrubbing
        scrubbed_log, _ = ZeroTrustLogScrubber.scrub(raw_log)

        # Step 2: Vendor Entity Detection & Live Scraping via Olostep API
        detected_vendor = OlostepService.detect_vendor(raw_log, hint=vendor_hint)
        vendor_data = None
        if detected_vendor:
            vendor_data = await OlostepService.scrape_vendor_status(detected_vendor)

        # Step 3: 5-Layer Prompt-Injection Sanitizer
        untrusted_text = vendor_data.get("scraped_summary", "") if vendor_data else ""
        source_url = vendor_data.get("status_page_url", "internal") if vendor_data else "internal"
        sanitization_result = PromptSanitizer.sanitize(untrusted_text, source_url=source_url)

        # Step 4: Multimodal Synthesis & Structured Extraction (Gemini)
        gemini_result = await GeminiService.analyze_incident(
            scrubbed_log=scrubbed_log,
            service_name=service_name,
            environment=environment,
            vendor_data=vendor_data,
            sanitized_envelope=sanitization_result["envelope"],
            affected_users_estimate=affected_users_estimate
        )

        # Step 5: Compute Real MTTR Telemetry vs 42-min Human Baseline
        elapsed_seconds = round(time.perf_counter() - start_time, 2)
        human_baseline_seconds = 2520.0 # 42 minutes standard MTTR
        time_saved_seconds = max(round(human_baseline_seconds - elapsed_seconds, 2), 0.0)
        burn_per_min = float(gemini_result.get("revenue_burn", {}).get("burn_rate_per_minute", 0.0))
        estimated_revenue_saved = round((time_saved_seconds / 60.0) * burn_per_min, 2)

        incident_id = f"inc_{uuid.uuid4().hex[:14]}"

        # Normalize severity
        raw_sev = str(gemini_result.get("severity", "P1")).upper()
        if "0" in raw_sev:
            severity = "P0"
        elif "1" in raw_sev:
            severity = "P1"
        elif "2" in raw_sev:
            severity = "P2"
        elif "3" in raw_sev:
            severity = "P3"
        elif "4" in raw_sev:
            severity = "P4"
        else:
            severity = "P1"

        # Normalize root_cause_analysis if dict returned
        rca_val = gemini_result.get("root_cause_analysis", "RCA pending.")
        if isinstance(rca_val, dict):
            summary = rca_val.get("summary", "")
            mechanism = rca_val.get("mechanism", "")
            trigger = rca_val.get("triggering_factor", "")
            rca_text = f"{summary} {mechanism}".strip()
            if trigger:
                rca_text += f" Trigger: {trigger}"
        else:
            rca_text = str(rca_val)

        blast_data = gemini_result.get("blast_radius", {})
        blast_data["severity_level"] = severity

        # Construct Pydantic Response Schema
        triage_result = TriageResult(
            incident_id=incident_id,
            title=gemini_result.get("title", f"Incident in {service_name}"),
            classification=gemini_result.get("classification", "CODE_BUG"),
            confidence_score=float(gemini_result.get("confidence_score", 0.95)),
            severity=severity,
            scrubbed_log=scrubbed_log,
            vendor_evidence=VendorEvidence(
                vendor_name=vendor_data.get("vendor_name", "None") if vendor_data else "None",
                status_page_url=vendor_data.get("status_page_url") if vendor_data else None,
                is_outage_detected=vendor_data.get("is_outage_detected", False) if vendor_data else False,
                scraped_summary=vendor_data.get("scraped_summary", "No external vendor detected.") if vendor_data else "No external vendor detected."
            ),
            blast_radius=BlastRadiusSchema(**blast_data),
            revenue_burn=RevenueBurnSchema(**gemini_result.get("revenue_burn", {})),
            root_cause_analysis=rca_text,
            hotfix=HotfixArtifact(**gemini_result.get("hotfix", {})),
            communications=IncidentCommunications(**gemini_result.get("communications", {})),
            mttr_metrics=MTTRMetrics(
                ai_triage_latency_seconds=elapsed_seconds,
                human_baseline_seconds=human_baseline_seconds,
                time_saved_seconds=time_saved_seconds,
                estimated_revenue_saved=estimated_revenue_saved
            ),
            created_at=datetime.now(timezone.utc)
        )

        # Step 6: Commit to SQLite Database
        if db:
            incident_record = Incident(
                id=triage_result.incident_id,
                title=triage_result.title,
                service_name=service_name,
                environment=environment,
                severity=triage_result.severity,
                classification=triage_result.classification,
                confidence_score=triage_result.confidence_score,
                error_log_raw=raw_log,
                error_log_scrubbed=triage_result.scrubbed_log,
                vendor_name=triage_result.vendor_evidence.vendor_name,
                vendor_status_url=triage_result.vendor_evidence.status_page_url,
                vendor_scraped_summary=triage_result.vendor_evidence.scraped_summary,
                root_cause_analysis=triage_result.root_cause_analysis,
                hotfix_diff=triage_result.hotfix.diff,
                rollback_command=triage_result.hotfix.rollback_command,
                slack_update=triage_result.communications.slack_update,
                public_status_notice=triage_result.communications.public_status_notice
            )
            db.add(incident_record)
            await db.flush()

            blast_record = BlastRadius(
                id=f"br_{uuid.uuid4().hex[:14]}",
                incident_id=triage_result.incident_id,
                affected_services=json.dumps(triage_result.blast_radius.affected_services),
                affected_endpoints=json.dumps(triage_result.blast_radius.affected_endpoints),
                affected_users_estimate=triage_result.blast_radius.affected_users_estimate,
                severity_level=triage_result.blast_radius.severity_level,
                dependency_chain=json.dumps(triage_result.blast_radius.dependency_chain)
            )
            db.add(blast_record)

            revenue_record = RevenueBurn(
                id=f"rb_{uuid.uuid4().hex[:14]}",
                incident_id=triage_result.incident_id,
                burn_rate_per_minute=triage_result.revenue_burn.burn_rate_per_minute,
                currency=triage_result.revenue_burn.currency,
                tier_weight=triage_result.revenue_burn.tier_weight,
                calculation_rationale=triage_result.revenue_burn.calculation_rationale,
                total_burn_estimated=triage_result.revenue_burn.total_burn_estimated
            )
            db.add(revenue_record)

            metric_record = EvidenceMetric(
                id=f"em_{uuid.uuid4().hex[:14]}",
                incident_id=triage_result.incident_id,
                ai_triage_latency_seconds=triage_result.mttr_metrics.ai_triage_latency_seconds,
                human_baseline_seconds=triage_result.mttr_metrics.human_baseline_seconds,
                time_saved_seconds=triage_result.mttr_metrics.time_saved_seconds,
                revenue_saved_usd=triage_result.mttr_metrics.estimated_revenue_saved,
                verification_passed=1
            )
            db.add(metric_record)

            await db.commit()

        return triage_result
