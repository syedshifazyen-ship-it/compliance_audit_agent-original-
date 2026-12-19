# Compliance & Audit Agent

An AI agent for compliance and audit teams. It helps review audit documents, track findings and corrective actions, and uses Hindsight memory to recall past audits so recurring issues are recognized instead of rediscovered each cycle.

**Live demo:** https://compliance-audit-agent-original-1.onrender.com
**Demo video:** https://youtu.be/s_sWDOXGhk8
**Repository:** https://github.com/syedshifazyen-ship-it/compliance_audit_agent-original-

---

## Why memory matters

Audit work repeats. The same access-review gaps, missing training records, and vendor assessment issues appear cycle after cycle. A stateless chatbot starts from zero each time. This project stores findings and corrective-action context in Hindsight, then retrieves relevant history when a new question or document comes in.

## Features

- **Document library:** Upload policies, audit reports, and supporting evidence (PDF, DOCX, XLS/XLSX, TXT).
- **Compliance findings:** Filter by risk level (High, Medium, Low), search findings and root causes, and see whether each finding is new or a repeat.
- **AI Memory:** Search what the system remembers about a topic, review recurring findings, and view document history.
- **AI Assistant:** Ask questions about audit evidence, or run What-If scenarios. Memory can be switched on or off to compare answers.
- **Reports and policies:** Summaries of findings and policy references.

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts
- **Backend:** FastAPI (Python 3.11)
- **Memory:** Hindsight (Hindsight Cloud or self-hosted)
- **LLM:** Groq (`openai/gpt-oss-120b` or `qwen/qwen3-32b`)
- **Deployment:** Render (backend as a Web Service, frontend as a Static Site)

## How Hindsight is used

1. **Retain:** When documents are analyzed, findings and corrective-action context are stored in Hindsight.
2. **Recall:** `GET /memory/recall?query=...` searches Hindsight and returns related past findings. The AI Memory page uses this route.
3. **Assistant:** When memory is on, recalled context is added to the assistant's prompt so answers reflect previous audits. When memory is off, answers use only the current question.
4. **Startup check:** `memory_service.health_check` runs when the backend starts.

## Project structure

