from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from datetime import datetime, timezone
from app.core.database import get_db
from app.config import settings

router = APIRouter(prefix="/health", tags=["Health"])

@router.get("")
async def get_health(db: AsyncSession = Depends(get_db)):
    """
    Checks backend service status, database connectivity, WAL mode, and API configurations.
    """
    db_connected = False
    wal_enabled = False
    try:
        result = await db.execute(text("PRAGMA journal_mode;"))
        mode = result.scalar()
        db_connected = True
        wal_enabled = (mode.lower() == "wal")
    except Exception:
        db_connected = False

    return {
        "status": "healthy" if db_connected else "degraded",
        "version": "1.0.0",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "database": {
            "connected": db_connected,
            "journal_mode": "wal" if wal_enabled else "unknown"
        },
        "integrations": {
            "olostep_configured": bool(settings.OLOSTEP_API_KEY and settings.OLOSTEP_API_KEY != "your_olostep_api_key_here"),
            "gemini_configured": bool(settings.GEMINI_API_KEY and settings.GEMINI_API_KEY != "your_gemini_api_key_here")
        }
    }
