from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from db import company_name
from services import report_service
from utils.security import current_user

router = APIRouter(tags=["reports"])

@router.post("/reports/generate")
def generate(user=Depends(current_user)):
    report_id = report_service.generate_report(user["company_id"], company_name(user["company_id"]))
    return {"report_id": report_id}

@router.get("/reports/{report_id}/pdf")
def download(report_id: int, user=Depends(current_user)):
    path = report_service.get_report_path(user["company_id"], report_id)
    if not path:
        raise HTTPException(404, "Report not found")
    return FileResponse(path, media_type="application/pdf", filename=f"report-{report_id}.pdf")
