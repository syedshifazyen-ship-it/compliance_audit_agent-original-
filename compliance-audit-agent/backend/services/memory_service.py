import os
import re
import asyncio
from hindsight_client import Hindsight

class MemoryNotConfigured(Exception):
    pass

def _new_client() -> Hindsight:
    base_url = os.getenv("HINDSIGHT_API_URL")
    if not base_url:
        raise MemoryNotConfigured("HINDSIGHT_API_URL is not set in .env")
    api_key = os.getenv("HINDSIGHT_API_KEY")
    if api_key:
        return Hindsight(base_url=base_url, api_key=api_key)
    return Hindsight(base_url=base_url)

def _bank_id(company: str) -> str:
    # One memory bank per company, with a safe ID.
    return "company-" + re.sub(r"[^a-z0-9]+", "-", company.lower()).strip("-")

def retain(company: str, text: str) -> None:
    """Store one finding in the company's Hindsight memory bank."""
    async def _run():
        await _new_client().aretain(bank_id=_bank_id(company), content=text)
    asyncio.run(_run())


def recall(company: str, query: str) -> list[str]:
    """Return relevant memory snippets for this company."""
    async def _run():
        return await _new_client().arecall(bank_id=_bank_id(company), query=query)
    try:
        result = asyncio.run(_run())
    except Exception as e:
        # A bank with no memories yet returns 404. That means "no history", not an error.
        if "404" in str(e) or "not found" in str(e).lower():
            return []
        raise
    return [r.text for r in result.results]

def health_check() -> bool:
    """Check that Hindsight Cloud is reachable at startup."""
    try:
        
        recall("health-check", "ping")

        print("Hindsight connected:", os.getenv("HINDSIGHT_API_URL"))
        return True
    except Exception as e:
        if "not found" in str(e).lower():
            # The server replied, so the URL and key are reaching Hindsight Cloud.
            print("Hindsight connected:", os.getenv("HINDSIGHT_API_URL"))
            return True
        print("Hindsight NOT reachable:", e)
        return False




