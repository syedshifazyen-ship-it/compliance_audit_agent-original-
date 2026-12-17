from fastapi import APIRouter, Depends, HTTPException
from models.schemas import StatusIn
from services import compliance_service
from utils.security import current_user



router = APIRouter(tags=["compliance"])

@router.get("/compliance/findings")
def list_findings(status: str | None = None, user=Depends(current_user)):
    return compliance_service.list_findings(user["company_id"], status)

@router.get("/compliance/recurring")
def list_recurring(user=Depends(current_user)):
    return compliance_service.find_recurring(user["company_id"])


@router.get("/compliance/overdue")
def list_overdue(user=Depends(current_user)):
    return compliance_service.list_overdue(user["company_id"])

@router.post("/compliance/findings/{finding_id}/status")
def set_status(finding_id: int, body: StatusIn, user=Depends(current_user)):
    if not compliance_service.update_status(user["company_id"], finding_id, body.status):
        raise HTTPException(404, "Finding not found")
    return {"finding_id": finding_id, "status": body.status}
