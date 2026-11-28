from app.api.health import router as health_router
from app.api.incidents import router as incidents_router
from app.api.triage import router as triage_router
from app.api.metrics import router as metrics_router

__all__ = ["health_router", "incidents_router", "triage_router", "metrics_router"]
