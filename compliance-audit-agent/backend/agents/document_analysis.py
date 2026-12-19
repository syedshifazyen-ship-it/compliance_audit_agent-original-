import json
import re
from agents.llm import ask

SYSTEM = """You are a compliance auditor. Read the audit report text and list every finding
(gap, exception, overdue item, control failure, or recommendation that signals a problem).
Return ONLY a JSON array. Each item must be:
{"page": <integer or null>, "title": "<short title>", "description": "<one or two sentences>",
 "severity": "High" | "Medium" | "Low"}
Use only information stated in the text. If there are no findings, return []."""

def _parse_array(raw: str) -> list:
    raw = raw.strip()
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        match = re.search(r"\[.*\]", raw, re.S)
        if not match:
            return []
        try:
            data = json.loads(match.group(0))
        except json.JSONDecodeError:
            return []
    return data if isinstance(data, list) else []

def analyze_audit(text: str) -> list[dict]:
    # Limit input size. Very long reports should be split in a later version.
    raw = ask(SYSTEM, text[:10000], temperature=0)
    clean = []
    for item in _parse_array(raw):
        if not isinstance(item, dict) or not item.get("title"):
            continue
        severity = str(item.get("severity", "Low")).capitalize()
        if severity not in ("High", "Medium", "Low"):
            severity = "Low"
        page = item.get("page")
        clean.append({
            "page": page if isinstance(page, int) else None,
            "title": str(item["title"])[:200],
            "description": str(item.get("description") or ""),
            "severity": severity,
        })
    return clean
