from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List
import os

class Settings(BaseSettings):
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    ENVIRONMENT: str = "development"
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://halcyon-ai.vercel.app",
    ]
    
    # Live Web Scraping
    OLOSTEP_API_KEY: str = ""
    
    # LLM Engine
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.5-flash"
    
    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./halcyon.db"
    SYNC_DATABASE_URL: str = "sqlite:///./halcyon.db"

    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
