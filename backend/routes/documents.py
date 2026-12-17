from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from models.document import UploadResultOut
from services import document_service
from utils.file_processor import save_pdf
from fastapi.concurrency import run_in_threadpool
from utils.security import current_user

router = APIRouter(tags=["documents"])

@router.post("/documents/upload", response_model=UploadResultOut)
async def upload_audit(file: UploadFile = File(...), user=Depends(current_user)):
    path = await save_pdf(file)
    doc_id = document_service.create_document(user["company_id"], file.filename, path, "audit")
    try:
       result = await run_in_threadpool(document_service.process_document, user["company_id"], doc_id)
    except Exception as e:
        raise HTTPException(500, f"Document saved but analysis failed: {e}")
    return UploadResultOut(
        document_id=doc_id,
        filename=file.filename,
        doc_type="audit",
        findings_created=result["findings_created"],
        memory_errors=result["memory_errors"],
    )


@router.get("/documents")
def list_audits(user=Depends(current_user)):
    return document_service.list_documents(user["company_id"], doc_type="audit")

@router.get("/documents/{doc_id}/analysis")
def document_analysis(doc_id: int, user=Depends(current_user)):
    doc = document_service.get_document(user["company_id"], doc_id)
    if not doc:
        raise HTTPException(404, "Document not found")
    return {
        "document_id": doc["id"],
        "filename": doc["filename"],
        "status": doc["status"],
        "findings": document_service.document_findings(user["company_id"], doc_id),
    }

@router.get("/documents/{doc_id}/file")
def document_file(doc_id: int, user=Depends(current_user)):
    doc = document_service.get_document(user["company_id"], doc_id)
    if not doc:
        raise HTTPException(404, "Document not found")
    return FileResponse(doc["path"], media_type="application/pdf", filename=doc["filename"])
