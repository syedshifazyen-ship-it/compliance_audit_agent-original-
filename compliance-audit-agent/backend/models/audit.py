from pydantic import BaseModel

class OpenByRisk(BaseModel):
    High: int
    Medium: int
    Low: int

class DashboardOut(BaseModel):
    readiness_percent: int
    total_findings: int
    open_by_risk: OpenByRisk
    overdue: int
    recent_documents: list[dict]
