import os
import re
from hindsight_client import Hindsight

class MemoryNotConfigured(Exception):
    pass

_client = None

def _get_client() -> Hindsight:
    global _client
    if _client is None:
        base_url = os.getenv("HINDSIGHT_API_URL")
        if not base_url:
            raise MemoryNotConfigured("HINDSIGHT_API_URL is not set in .env")
        api_key = os.getenv("HINDSIGHT_API_KEY")
        if api_key:
            _client = Hindsight(base_url=base_url, api_key=api_key)
        else:
            _client = Hindsight(base_url=base_url)
    return _client

def _bank_id(company: str) -> str:
    # One memory bank per company, with a safe ID.
    return "company-" + re.sub(r"[^a-z0-9]+", "-", company.lower()).strip("-")

def retain(company: str, text: str) -> None:
    """Store one finding in the company's Hindsight memory bank."""
    _get_client().retain(bank_id=_bank_id(company), content=text)

def recall(company: str, query: str) -> list[str]:
    """Return relevant memory snippets for this company."""
    result = _get_client().recall(bank_id=_bank_id(company), query=query)
    return [r.text for r in result.results]
