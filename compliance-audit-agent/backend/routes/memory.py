from fastapi import APIRouter, Depends
from db import company_name
from agents import memory_agent
from services import compliance_service, document_service
from utils.security import current_user

router = APIRouter(tags=["memory"])

@router.get("/memory/history")
def history(user=Depends(current_user)):
    """All uploaded documents, newest first."""
    return document_service.list_documents(user["company_id"])

@router.get("/memory/recurring")
def recurring(user=Depends(current_user)):
    return compliance_service.find_recurring(user["company_id"])

@router.get("/memory/recall")
def recall(query: str, user=Depends(current_user)):
    company = company_name(user["company_id"])
    memories, error = memory_agent.recall_context(company, query, use_memory=True)
    return {"memories": memories, "memory_error": error}
