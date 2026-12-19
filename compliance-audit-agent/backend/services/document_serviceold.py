from datetime import datetime, timezone
from db import get_conn
from agents.document_analysis import analyze_audit
from agents import memory_agent
from services.risk_service import score_finding
from utils.file_processor import extract_text

def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")

def _company_name(conn, company_id: int) -> str:
    row = conn.execute("SELECT name FROM companies WHERE id = ?", (company_id,)).fetchone()
    return row["name"] if row else ""

def create_document(company_id: int, filename: str, path: str, doc_type: str) -> int:
    conn = get_conn()
    try:
        cur = conn.execute(
            "INSERT INTO documents (company_id, doc_type, filename, path, status, uploaded_at) "
            "VALUES (?, ?, ?, ?, ?, ?)",
            (company_id, doc_type, filename, path, "uploaded", _now()),
        )
        conn.commit()
        return cur.lastrowid
    finally:
        conn.close()

def process_document(company_id: int, document_id: int) -> dict:
    """Extract text. Audits are also analyzed, stored as findings, and retained to memory."""
    conn = get_conn()
    try:
        doc = conn.execute(
            "SELECT * FROM documents WHERE id = ? AND company_id = ?", (document_id, company_id)
        ).fetchone()
        if not doc:
            raise ValueError("Document not found")
        company = _company_name(conn, company_id)

        try:
            text = extract_text(doc["path"])
            conn.execute("UPDATE documents SET extracted_text = ?, status = 'extracted' WHERE id = ?",
                         (text, document_id))
            conn.commit()

            if doc["doc_type"] == "policy":
                conn.execute("UPDATE documents SET status = 'ready' WHERE id = ?", (document_id,))
                conn.commit()
                return {"findings_created": 0, "memory_errors": []}

            items = analyze_audit(text)
            memory_errors = []
            for item in items:
                risk = score_finding(item["severity"])
                now = _now()
                conn.execute(
                    "INSERT INTO findings (company_id, document_id, page, title, description, severity, "
                    "risk_score, risk_level, status, due_date, created_at, updated_at) "
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?, ?)",
                    (company_id, document_id, item["page"], item["title"], item["description"],
                     item["severity"], risk["risk_score"], risk["risk_level"], risk["due_date"],
                     now, now),
                )
                err = memory_agent.retain_finding(company, item, doc["filename"])
                if err and err not in memory_errors:
                    memory_errors.append(err)

            conn.execute("UPDATE documents SET status = 'analyzed' WHERE id = ?", (document_id,))
            conn.commit()
            return {"findings_created": len(items), "memory_errors": memory_errors}
        except Exception:
            conn.rollback()
            conn.execute("UPDATE documents SET status = 'failed' WHERE id = ?", (document_id,))
            conn.commit()
            raise
    finally:
        conn.close()

def list_documents(company_id: int, doc_type: str | None = None) -> list[dict]:
    sql = "SELECT id, filename, doc_type, status, uploaded_at FROM documents WHERE company_id = ?"
    params: list = [company_id]
    if doc_type:
        sql += " AND doc_type = ?"
        params.append(doc_type)
    sql += " ORDER BY id DESC"
    conn = get_conn()
    try:
        return [dict(r) for r in conn.execute(sql, params).fetchall()]
    finally:
        conn.close()

def get_document(company_id: int, document_id: int) -> dict | None:
    conn = get_conn()
    try:
        row = conn.execute(
            "SELECT * FROM documents WHERE id = ? AND company_id = ?", (document_id, company_id)
        ).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()

def document_findings(company_id: int, document_id: int) -> list[dict]:
    conn = get_conn()
    try:
        rows = conn.execute(
            "SELECT id, page, title, description, severity, risk_score, risk_level, status, due_date "
            "FROM findings WHERE company_id = ? AND document_id = ? ORDER BY id",
            (company_id, document_id),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()
