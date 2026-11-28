from pydantic import BaseModel, Field

class RevenueBurnSchema(BaseModel):
    burn_rate_per_minute: float = Field(default=0.0, ge=0.0, description="Estimated revenue lost per minute ($/min)")
    currency: str = Field(default="USD", max_length=10)
    tier_weight: str = Field(default="CRITICAL_PATH", description="e.g. CRITICAL_PATH, DEGRADED, NON_CRITICAL")
    calculation_rationale: str = Field(..., description="Justification and math behind the revenue burn rate")
    total_burn_estimated: float = Field(default=0.0, ge=0.0, description="Total projected burn if not mitigated")
