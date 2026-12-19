import os
import uuid
from datetime import datetime, timezone
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from db import get_conn
from services import compliance_service

REPORT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "reports")

def generate_report(company_id: int, company_name: str) -> int:
    summary = compliance_service.dashboard_summary(company_id)
    findings = compliance_service.list_findings(company_id, status=None)
    open_findings = [f for f in findings if f["status"] != "resolved"]

    os.makedirs(REPORT_DIR, exist_ok=True)
    path = os.path.join(REPORT_DIR, f"{uuid.uuid4().hex}.pdf")

    c = canvas.Canvas(path, pagesize=A4)
    width, height = A4
    y = height - 50

    def write(text: str, size: int = 10):
        nonlocal y
        if y < 60:
            c.showPage()
            y = height - 50
        c.setFont("Helvetica", size)
        c.drawString(40, y, text[:110])
        y -= size + 6

    write("Compliance Audit Readiness Report", 16)
    write(f"Company: {company_name}")
    write(f"Generated: {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}")
    write("")
    write(f"Readiness: {summary['readiness_percent']}%")
    write(f"Total findings: {summary['total_findings']}")
    write(f"Open - High: {summary['open_by_risk']['High']}, "
          f"Medium: {summary['open_by_risk']['Medium']}, Low: {summary['open_by_risk']['Low']}")
    write(f"Overdue: {summary['overdue']}")
    write("")
    write("Open findings", 12)
    if not open_findings:
        write("No open findings.")
    for f in open_findings:
        write(f"[{f['id']}] {f['severity']} | {f['title']} | {f['filename']} p{f['page']} | due {f['due_date']}")
    c.save()

    conn = get_conn()
    try:
        cur = conn.execute(
            "INSERT INTO reports (company_id, path, created_at) VALUES (?, ?, ?)",
            (company_id, path, datetime.now(timezone.utc).isoformat(timespec="seconds")),
        )
        conn.commit()
        return cur.lastrowid
    finally:
        conn.close()

def get_report_path(company_id: int, report_id: int) -> str | None:
    conn = get_conn()
    try:
        row = conn.execute(
            "SELECT path FROM reports WHERE id = ? AND company_id = ?", (report_id, company_id)
        ).fetchone()
        return row["path"] if row else None
    finally:
        conn.close()
