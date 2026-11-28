from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.core.database import init_db
from app.api.health import router as health_router
from app.api.incidents import router as incidents_router
from app.api.triage import router as triage_router
from app.api.metrics import router as metrics_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize SQLite database schema and WAL mode pragmas
    await init_db()
    yield

app = FastAPI(
    title="Halcyon AI — The 3 AM AI On-Call Engineer",
    description="Autonomous incident response, zero-trust log scrubbing, Olostep live scraping, and Gemini RCA engine.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration — allows Vercel production & preview deployments, plus local dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers under /api
app.include_router(health_router, prefix="/api")
app.include_router(incidents_router, prefix="/api")
app.include_router(triage_router, prefix="/api")
app.include_router(metrics_router, prefix="/api")

# Direct aliases for /health, /metrics, /triage, /incidents
app.include_router(health_router)
app.include_router(incidents_router)
app.include_router(triage_router)
app.include_router(metrics_router)

@app.get("/")
async def root():
    return {
        "app": "Halcyon AI",
        "description": "Your 3 AM AI On-Call Engineer",
        "docs_url": "/docs",
        "health_url": "/api/health"
    }
