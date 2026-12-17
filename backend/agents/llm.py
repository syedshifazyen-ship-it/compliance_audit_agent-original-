import os
from groq import Groq

MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
_client = None

def _get_client() -> Groq:
    global _client
    if _client is None:
        key = os.getenv("GROQ_API_KEY")
        if not key:
            raise RuntimeError("GROQ_API_KEY is not set in .env")
        _client = Groq(api_key=key)
    return _client

def ask(system: str, user: str, temperature: float = 0.2) -> str:
    resp = _get_client().chat.completions.create(
        model=MODEL,
        temperature=temperature,
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
    )
    return resp.choices[0].message.content
