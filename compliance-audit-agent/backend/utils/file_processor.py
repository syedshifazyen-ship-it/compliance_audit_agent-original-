import os
import uuid
from fastapi import HTTPException, UploadFile
from pypdf import PdfReader

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")

async def save_pdf(file: UploadFile) -> str:
    """Save an uploaded PDF to uploads/ and return its path."""
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Only PDF files are supported")
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4().hex}.pdf")
    with open(path, "wb") as f:
        f.write(await file.read())
    return path

def extract_text(path: str) -> str:
    """Return the PDF text with [Page N] markers. Raises if nothing readable."""
    reader = PdfReader(path)
    text = "\n".join(f"[Page {i+1}]\n{p.extract_text() or ''}"
                     for i, p in enumerate(reader.pages))
    if not text.replace("[Page", "").strip():
        raise HTTPException(400, "No readable text in PDF (scanned files need OCR)")
    return text
