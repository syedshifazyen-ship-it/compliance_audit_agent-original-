from fastapi import APIRouter, Depends
from models.audit import DashboardOut
from services import compliance_service
from utils.security import current_user

router = APIRouter(tags=["dashboard"])

@router.get("/dashboard/summary", response_model=DashboardOut)
def summary(user=Depends(current_user)):
    return compliance_service.dashboard_summary(user["company_id"])
