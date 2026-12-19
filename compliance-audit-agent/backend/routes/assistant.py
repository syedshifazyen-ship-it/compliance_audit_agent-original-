from fastapi import APIRouter, Depends
from agents import compliance_agent
from db import company_name
from models.schemas import ChatIn
from utils.security import current_user

router = APIRouter(tags=["assistant"])

@router.post("/chat")
def chat(body: ChatIn, user=Depends(current_user)):
    company = company_name(user["company_id"])
    return compliance_agent.answer(user["company_id"], company, body.message, body.use_memory)
