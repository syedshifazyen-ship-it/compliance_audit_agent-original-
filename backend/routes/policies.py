from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from db import company_name
from models.document import UploadResultOut
from services import document_service, policy_service
from utils.file_processor import save_pdf
from utils.security import current_user

router = APIRouter(tags=["policies"])

def _error(e: ValueError) -> HTTPException:
    code = 404 if "not found" in str(e) else 400
    return HTTPException(code, str(e))

@router.post("/policies/upload", response_model=UploadResultOut)
async def upload_policy(file: UploadFile = File(...), user=Depends(current_user)):
    path = await save_pdf(file)
    doc_id = policy_service.upload_policy(user["company_id"], file.filename, path)
    try:
        result = document_service.process_document(user["company_id"], doc_id)
    except Exception as e:
        raise HTTPException(500, f"Policy saved but processing failed: {e}")
    return UploadResultOut(
        document_id=doc_id,
        filename=file.filename,
        doc_type="policy",
        findings_created=result["findings_created"],
        memory_errors=result["memory_errors"],
    )


@router.get("/policies")
def list_policies(user=Depends(current_user)):
    return policy_service.list_policies(user["company_id"])

@router.get("/policies/{policy_id}")
def get_policy(policy_id: int, user=Depends(current_user)):
    doc = policy_service.get_policy(user["company_id"], policy_id)
    if not doc:
        raise HTTPException(404, "Policy not found")
    return {k: v for k, v in doc.items() if k != "extracted_text"}

@router.get("/policies/{policy_id}/impact")
def policy_impact(policy_id: int, user=Depends(current_user)):
    try:
        return policy_service.policy_impact(user["company_id"], policy_id)
    except ValueError as e:
        raise _error(e)

@router.post("/policies/{policy_id}/analyze")
def analyze_policy(policy_id: int, user=Depends(current_user)):
    try:
        text = policy_service.analyze_policy(user["company_id"], policy_id)
    except ValueError as e:
        raise _error(e)
    return {"policy_id": policy_id, "requirements": text}
