from typing import Optional
from services import memory_service
from services.memory_service import MemoryNotConfigured

def retain_finding(company: str, finding: dict, filename: str) -> Optional[str]:
    """Store one finding in memory. Returns an error message, or None on success."""
    try:
        page = finding.get("page")
        text = (
            f"[{filename}, page {page if page is not None else 'n/a'}] "
            f"{finding.get('severity', 'unknown')} - {finding.get('title', 'untitled')}: "
            f"{finding.get('description', '')}"
        )
        memory_service.retain(company, text)
        return None
    except MemoryNotConfigured as e:
        return str(e)
    except Exception as e:
        return f"Memory error: {e}"

def recall_context(company: str, query: str, use_memory: bool) -> tuple[list[str], Optional[str]]:
    """Return (memories, error). Memory failures never block the main request."""
    if not use_memory:
        return [], None
    try:
        return memory_service.recall(company, query), None
    except MemoryNotConfigured as e:
        return [], str(e)
    except Exception as e:
        return [], f"Memory error: {e}"

def flag_repeats(company: str, findings: list[dict], use_memory: bool = True) -> Optional[str]:
    """Add 'seen_before' and 'past_memories' to each finding. Returns an error message, or None."""
    error = None
    for f in findings:
        memories, err = recall_context(company, f["title"], use_memory)
        error = error or err
        f["past_memories"] = memories[:3]
        f["seen_before"] = len(memories) > 0
    return error
