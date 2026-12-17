from datetime import date, timedelta

# severity -> (risk_score, risk_level, days until due)
SEVERITY_RULES = {
    "High": (85, "High", 14),
    "Medium": (55, "Medium", 30),
    "Low": (25, "Low", 60),
}

def score_finding(severity: str) -> dict:
    score, level, days = SEVERITY_RULES.get(severity, SEVERITY_RULES["Low"])
    due = date.today() + timedelta(days=days)
    return {"risk_score": score, "risk_level": level, "due_date": due.isoformat()}
