from pydantic import BaseModel, Field
from typing import List, Optional

class BlastRadiusSchema(BaseModel):
    affected_services: List[str] = Field(default_factory=list, description="Microservices affected")
    affected_endpoints: List[str] = Field(default_factory=list, description="Impacted HTTP / RPC endpoints")
    affected_users_estimate: int = Field(default=0, ge=0, description="Estimated count of affected users")
    severity_level: str = Field(default="P1", description="P1, P2, P3, or P4")
    dependency_chain: Optional[List[str]] = Field(default_factory=list, description="Dependency trace of failing services")
