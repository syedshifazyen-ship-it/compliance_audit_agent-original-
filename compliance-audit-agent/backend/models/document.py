from typing import Literal
from pydantic import BaseModel

class DocumentOut(BaseModel):
    id: int
    filename: str
    doc_type: Literal["audit", "policy"]
    status: str
    uploaded_at: str

class UploadResultOut(BaseModel):
    document_id: int
    filename: str
    doc_type: Literal["audit", "policy"]
    findings_created: int
    memory_errors: list[str]
