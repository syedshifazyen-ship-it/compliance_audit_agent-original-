from pydantic import BaseModel

class RecurringIssueOut(BaseModel):
    title: str
    documents: int
    document_ids: str

class RecallOut(BaseModel):
    memories: list[str]
