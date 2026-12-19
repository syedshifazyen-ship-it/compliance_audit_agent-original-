from typing import Optional
from pydantic import BaseModel

class FindingOut(BaseModel):
    id: int
    document_id: int
    filename: str
    page: Optional[int]
    title: str
    description: Optional[str]
    severity: str
    risk_score: int
    risk_level: str
    status: str
    due_date: str
