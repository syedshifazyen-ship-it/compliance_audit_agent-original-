from agents.llm import ask
from services import document_service, compliance_service

MAX_CHARS = 30000

REQUIREMENTS_SYSTEM = """You are a compliance analyst. Read the policy text and list its requirements.
Return a short bulleted list. For each requirement give: the requirement, its deadline or frequency
if stated, and the control area (access, encryption, logging, vendor risk, change management,
backups, incident response, privacy, or other). Use only the text provided."""

IMPACT_SYSTEM = """You are a compliance analyst. Compare the policy text with the company's open
audit findings. For each finding the policy affects, say whether the policy makes it stricter,
creates a new requirement, or is already covered. Cite findings by ID like [finding 12].
Only use the content provided. If nothing is affected, say so."""

def upload_policy(company_id: int, filename: str, path: str) -> int:
    return document_service.create_document(company_id, filename, path, "policy")

def list_policies(company_id: int) -> list[dict]:
    return document_service.list_documents(company_id, doc_type="policy")

def get_policy(company_id: int, policy_id: int) -> dict | None:
    doc = document_service.get_document(company_id, policy_id)
    if not doc or doc["doc_type"] != "policy":
        return None
    return doc

def analyze_policy(company_id: int, policy_id: int) -> str:
    policy = get_policy(company_id, policy_id)
    if not policy:
        raise ValueError("Policy not found")
    if not policy.get("extracted_text"):
        raise ValueError("Policy has no extracted text yet")
    return ask(REQUIREMENTS_SYSTEM, policy["extracted_text"][:MAX_CHARS], temperature=0)

def policy_impact(company_id: int, policy_id: int) -> dict:
    policy = get_policy(company_id, policy_id)
    if not policy:
        raise ValueError("Policy not found")
    if not policy.get("extracted_text"):
        raise ValueError("Policy has no extracted text yet")

    findings = compliance_service.open_findings_for_context(company_id, limit=60)
    findings_text = "\n".join(
        f"[finding {f['id']}] {f['severity']} | {f['title']} | {f['description']}" for f in findings
    ) or "(no open findings)"
    prompt = (f"POLICY TEXT\n{policy['extracted_text'][:MAX_CHARS]}\n\n"
              f"OPEN FINDINGS\n{findings_text}")
    impact = ask(IMPACT_SYSTEM, prompt, temperature=0.1)
    return {"policy_id": policy_id, "impact": impact}
