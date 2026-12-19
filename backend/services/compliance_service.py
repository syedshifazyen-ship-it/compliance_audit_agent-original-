import re
from difflib import SequenceMatcher
from datetime import date

from db import get_conn


BASE_SQL = """
SELECT f.id, f.document_id, d.filename, f.page, f.title, f.description,
       f.severity, f.risk_score, f.risk_level, f.status, f.due_date,f.seen_before
FROM findings f
JOIN documents d ON d.id = f.document_id
WHERE f.company_id = ?
"""


def _rows(sql: str, params: list) -> list[dict]:
    conn = get_conn()
    try:
        return [
            dict(row)
            for row in conn.execute(sql, params).fetchall()
        ]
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
    sql = (
        BASE_SQL
        + " AND f.status != 'resolved' AND f.due_date < ? "
        + "ORDER BY f.due_date"
    )
    return _rows(sql, [company_id, date.today().isoformat()])


def open_findings_for_context(company_id: int, limit: int = 40) -> list[dict]:
    sql = (
        BASE_SQL
        + " AND f.status != 'resolved' "
        + "ORDER BY f.risk_score DESC LIMIT ?"
    )
    return _rows(sql, [company_id, limit])


def update_status(company_id: int, finding_id: int, status: str) -> bool:
    conn = get_conn()
    try:
        cur = conn.execute(
            "UPDATE findings SET status = ?, updated_at = datetime('now') "
            "WHERE id = ? AND company_id = ?",
            (status, finding_id, company_id)
        )
        conn.commit()
        return cur.rowcount > 0
    finally:
        conn.close()


def _normalize_title(title: str) -> str:
    title = title.lower()
    title = re.sub(r"[^a-z0-9\s]", " ", title)

    ignored_words = {
        "the", "a", "an", "is", "are", "was",
        "were", "of", "for", "and", "in", "to"
    }

    words = {
        word for word in title.split()
        if word not in ignored_words
    }

    return " ".join(sorted(words))


def _similar_titles(title1: str, title2: str) -> bool:
    first = _normalize_title(title1)
    second = _normalize_title(title2)

    if not first or not second:
        return False

    return SequenceMatcher(
        None,
        first,
        second
    ).ratio() >= 0.75


def find_recurring(company_id: int) -> list[dict]:
    """Find similar issue titles appearing across multiple documents."""

    findings = _rows(
        """
        SELECT f.id, f.document_id, f.title
        FROM findings f
        WHERE f.company_id = ?
        ORDER BY f.id
        """,
        [company_id]
    )

    groups = []

    for finding in findings:
        matched_group = None

        for group in groups:
            if _similar_titles(finding["title"], group["title"]):
                matched_group = group
                break

        if matched_group is None:
            groups.append({
                "title": finding["title"],
                "document_ids": {finding["document_id"]}
            })
        else:
            matched_group["document_ids"].add(finding["document_id"])

    recurring = []

    for group in groups:
        document_ids = sorted(group["document_ids"])

        if len(document_ids) > 1:
            recurring.append({
                "title": group["title"],
                "documents": len(document_ids),
                "document_ids": ",".join(
                    str(doc_id) for doc_id in document_ids
                )
            })

    return sorted(
        recurring,
        key=lambda item: item["documents"],
        reverse=True
    )


def dashboard_summary(company_id: int) -> dict:
    today = date.today().isoformat()
    conn = get_conn()

    try:
        total = conn.execute(
            "SELECT COUNT(*) FROM findings WHERE company_id = ?",
            (company_id,)
        ).fetchone()[0]

        resolved = conn.execute(
            "SELECT COUNT(*) FROM findings "
            "WHERE company_id = ? AND status = 'resolved'",
            (company_id,)
        ).fetchone()[0]

        open_rows = conn.execute(
            "SELECT severity, COUNT(*) AS n FROM findings "
            "WHERE company_id = ? AND status != 'resolved' "
            "GROUP BY severity",
            (company_id,)
        ).fetchall()

        overdue = conn.execute(
            "SELECT COUNT(*) FROM findings "
            "WHERE company_id = ? AND status != 'resolved' "
            "AND due_date < ?",
            (company_id, today)
        ).fetchone()[0]

        docs = conn.execute(
            "SELECT id, filename, doc_type, status, uploaded_at "
            "FROM documents WHERE company_id = ? "
            "ORDER BY id DESC LIMIT 5",
            (company_id,)
        ).fetchall()

    finally:
        conn.close()

    open_by_risk = {"High": 0, "Medium": 0, "Low": 0}

    for row in open_rows:
        if row["severity"] in open_by_risk:
            open_by_risk[row["severity"]] = row["n"]

    readiness = 100 if total == 0 else round(resolved * 100 / total)

    return {
        "readiness_percent": readiness,
        "total_findings": total,
        "open_by_risk": open_by_risk,
        "overdue": overdue,
        "recent_documents": [dict(doc) for doc in docs]
    }