from datetime import date
from db import get_conn

BASE_SQL = """
SELECT f.id, f.document_id, d.filename, f.page, f.title, f.description, f.severity,
       f.risk_score, f.risk_level, f.status, f.due_date
FROM findings f
JOIN documents d ON d.id = f.document_id
WHERE f.company_id = ?"""

def _rows(sql: str, params: list) -> list[dict]:
    conn = get_conn()
    try:
        return [dict(r) for r in conn.execute(sql, params).fetchall()]
    finally:
        conn.close()

def list_findings(company_id: int, status: str | None = None) -> list[dict]:
    sql, params = BASE_SQL, [company_id]
    if status:
        sql += " AND f.status = ?"
        params.append(status)
    sql += " ORDER BY f.risk_score DESC, f.id"
    return _rows(sql, params)

def list_overdue(company_id: int) -> list[dict]:
    sql = BASE_SQL + " AND f.status != 'resolved' AND f.due_date < ? ORDER BY f.due_date"
    return _rows(sql, [company_id, date.today().isoformat()])

def open_findings_for_context(company_id: int, limit: int = 40) -> list[dict]:
    sql = BASE_SQL + " AND f.status != 'resolved' ORDER BY f.risk_score DESC LIMIT ?"
    return _rows(sql, [company_id, limit])

def update_status(company_id: int, finding_id: int, status: str) -> bool:
    conn = get_conn()
    try:
        cur = conn.execute(
            "UPDATE findings SET status = ?, updated_at = datetime('now') WHERE id = ? AND company_id = ?",
            (status, finding_id, company_id),
        )
        conn.commit()
        return cur.rowcount > 0
    finally:
        conn.close()

def find_recurring(company_id: int) -> list[dict]:
    """Issues whose title appears in more than one document."""
    sql = """
    SELECT f.title AS title,
           COUNT(DISTINCT f.document_id) AS documents,
           GROUP_CONCAT(DISTINCT f.document_id) AS document_ids
    FROM findings f
    WHERE f.company_id = ?
    GROUP BY LOWER(f.title)
    HAVING COUNT(DISTINCT f.document_id) > 1
    ORDER BY documents DESC"""
    return _rows(sql, [company_id])

def dashboard_summary(company_id: int) -> dict:
    today = date.today().isoformat()
    conn = get_conn()
    try:
        total = conn.execute(
            "SELECT COUNT(*) FROM findings WHERE company_id = ?", (company_id,)).fetchone()[0]
        resolved = conn.execute(
            "SELECT COUNT(*) FROM findings WHERE company_id = ? AND status = 'resolved'",
            (company_id,)).fetchone()[0]
        open_rows = conn.execute(
            "SELECT severity, COUNT(*) AS n FROM findings "
            "WHERE company_id = ? AND status != 'resolved' GROUP BY severity",
            (company_id,)).fetchall()
        overdue = conn.execute(
            "SELECT COUNT(*) FROM findings WHERE company_id = ? AND status != 'resolved' "
            "AND due_date < ?", (company_id, today)).fetchone()[0]
        docs = conn.execute(
            "SELECT id, filename, doc_type, status, uploaded_at FROM documents "
            "WHERE company_id = ? ORDER BY id DESC LIMIT 5", (company_id,)).fetchall()
    finally:
        conn.close()

    open_by_risk = {"High": 0, "Medium": 0, "Low": 0}
    for r in open_rows:
        if r["severity"] in open_by_risk:
            open_by_risk[r["severity"]] = r["n"]

    readiness = 100 if total == 0 else round(resolved * 100 / total)
    return {
        "readiness_percent": readiness,
        "total_findings": total,
        "open_by_risk": open_by_risk,
        "overdue": overdue,
        "recent_documents": [dict(d) for d in docs],
    }
