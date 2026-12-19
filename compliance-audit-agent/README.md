# 🛡️ ComplyAI — AI-Powered Compliance & Audit Intelligence Agent

<p align="center">
  <strong>From compliance detection to intelligent, evidence-driven remediation.</strong>
</p>

<p align="center">
  An AI-powered compliance and audit assistance platform designed to help organisations understand regulatory requirements, analyse supporting evidence, identify potential compliance gaps, and manage corrective actions through an intelligent, connected workflow.
</p>

---

## 📌 Overview

Compliance management is often fragmented across documents, spreadsheets, audit reports, and manual review processes. Organisations spend considerable time interpreting policies, collecting evidence, identifying gaps, assessing risks, and tracking corrective actions.

**ComplyAI** aims to transform this process through AI-powered document intelligence, requirement-to-evidence mapping, explainable gap detection, persistent audit memory, and closed-loop remediation.

Rather than simply generating document summaries or audit reports, ComplyAI is designed to connect the entire compliance lifecycle — from understanding a requirement to evaluating evidence and verifying whether an identified issue has been addressed.

### The Core Idea

> Most compliance workflows identify what is wrong. ComplyAI aims to help organisations understand why it happened, determine what evidence is needed, take corrective action, and verify whether the issue has actually been resolved.

---

## 🎯 Problem Statement

Traditional compliance and audit management presents several challenges:

- **Manual policy interpretation:** Understanding lengthy regulatory documents and extracting actionable requirements is time-consuming.
- **Fragmented evidence:** Supporting documents are scattered across different systems and formats.
- **Difficult evidence validation:** Finding whether a document genuinely satisfies a specific requirement requires manual examination.
- **Limited explainability:** Basic compliance checklists may identify a gap without explaining the supporting evidence or reasoning.
- **Repeated audit findings:** Organisations often investigate similar issues across multiple audit cycles.
- **Reactive remediation:** Identifying a problem does not automatically ensure that it gets resolved.
- **Policy changes:** Organisations struggle to identify which requirements, departments, and evidence records are affected by updated policies.

ComplyAI addresses these challenges through an integrated, AI-assisted compliance workflow.

---

## ✨ Key Features

### 1. Intelligent Compliance Dashboard

A centralised dashboard providing an overview of the organisation's compliance environment.

- Compliance readiness overview.
- Document and finding summaries.
- Risk distribution and compliance trend visualisation.
- Priority findings and risk indicators.
- Recently remembered organisational insights.
- Interactive dashboard navigation.
- Dark and light theme support.

### 2. Document Management & Analysis

A dedicated document workspace for managing compliance-related files.

- Upload and organise compliance documents.
- Preview document information.
- Review document analysis previews.
- Identify potential evidence gaps.
- Provide a foundation for automated document processing and evidence extraction.

### 3. Compliance Risk Analysis

A structured view of compliance findings and their severity.

- High, medium, and low risk categorisation.
- Search and filter compliance findings.
- Identify new and recurring issues.
- View root causes and supporting evidence.
- Explore suggested remediation options.
- Mark findings as reviewed.
- Track priority compliance concerns.

### 4. Repeat Issue Intelligence

One of ComplyAI's central differentiators is identifying compliance issues that appear repeatedly across audit cycles.

Rather than treating every finding as a new problem, the platform is designed to retain historical context and highlight recurring patterns.

- Distinguish new findings from recurring findings.
- Identify unresolved compliance gaps.
- Understand recurring root causes.
- Compare historical audit patterns.
- Prioritise long-term corrective actions.
- Reduce repeated investigations of the same organisational problems.

### 5. Organisational AI Memory

A dedicated space for retaining useful organisational compliance knowledge.

- Previously identified issues.
- Historical audit insights.
- Recurring compliance patterns.
- Lessons learned.
- Organisational context for future analysis.
- Historical information to support future audit investigations.

The objective is to make previous audit knowledge useful in future compliance decisions.

### 6. AI Assistant & Floating Chatbot

An AI-assisted interface designed to make compliance information easier to explore.

- Ask questions about compliance findings.
- Explore organisational audit context.
- Get assistance understanding potential risks.
- Interact through a dedicated AI assistant interface.
- Access the assistant through a floating chatbot shortcut available directly within the dashboard.
- Support conversational exploration of compliance information.

### 7. What-If Analysis

A scenario-based interface for exploring hypothetical compliance situations.

- Explore hypothetical compliance scenarios.
- Understand how unresolved issues could affect compliance readiness.
- Examine potential changes in risk conditions.
- Support informed compliance decision-making.

### 8. Live Risk Map — Interactive Preview

A visual risk-map interface designed to represent risk areas and compliance hotspots.

- Visual representation of risk zones.
- Risk-level indicators.
- Geographic-style risk visualisation.
- Identification of areas requiring attention.
- A foundation for future location-based risk intelligence.

**Note:** The current Risk Map is an illustrative preview. Actual live risk intelligence requires integration with real organisational, geographic, and risk data sources.

### 9. Compliance Reports

A reporting workspace designed to summarise compliance activity.

- Compliance findings overview.
- Risk and recurring issue summaries.
- Organisational memory insights.
- Report preview and generation workflow.
- Foundation for downloadable audit reports.

---

## 🧠 What Makes ComplyAI Different?

ComplyAI is designed around a continuous audit intelligence workflow rather than one-time document analysis.

| Traditional compliance approach | ComplyAI's intended approach |
|---|---|
| Manual policy interpretation | AI-assisted requirement extraction |
| Separate document examination | Requirement-to-evidence mapping |
| Basic checklist-based gap identification | Explainable evidence-grounded gap analysis |
| Treat findings independently | Investigate possible root causes |
| Repeat previous audit investigations | Retrieve historical audit memory |
| Manually examine policy updates | Policy change impact analysis |
| Track issues in spreadsheets | Centralised corrective-action management |
| Generate one-time audit reports | Continuous reassessment and verification |

**Our central differentiator: Evidence traceability combined with closed-loop remediation and persistent audit intelligence.**

ComplyAI is not positioned as the first AI compliance platform. Its intended differentiation is the integration of explainability, historical context, evidence analysis, and remediation verification in one connected workflow.

---

# 🏗️ System Architecture

The proposed architecture separates the user interface, backend services, data persistence, document intelligence, and AI orchestration.

## High-Level Architecture

```mermaid
flowchart TB
    U["Organisation Users / Auditors"]

    subgraph FRONTEND["Presentation Layer"]
        UI["React + TypeScript"]
        AUTHUI["Authentication Interface"]
        DASH["Compliance Dashboard"]
        DOCUI["Document & Policy Management"]
        CHAT["Floating AI Assistant"]
        RISK["Risk Map & Analytics"]
    end

    subgraph BACKEND["Backend Layer"]
        API["FastAPI Application"]
        AUTH["Authentication & RBAC"]
        DOC["Document Processing Service"]
        POLICY["Policy Management"]
        FIND["Findings & Remediation"]
        REPORT["Reporting Service"]
    end

    subgraph AI["AI Intelligence Layer"]
        EXTRACT["Requirement Extraction"]
        EVIDENCE["Evidence Analysis"]
        GAP["Gap Detection"]
        ROOT["Root Cause Analysis"]
        MEMORY["Audit Memory Retrieval"]
        IMPACT["Policy Impact Analysis"]
        AGENT["AI Workflow Orchestrator"]
    end

    subgraph DATA["Data Layer"]
        PG[("PostgreSQL")]
        VECTOR[("Vector Search / pgvector")]
        FILES[("Document Storage")]
    end

    U --> UI
    UI --> AUTHUI
    UI --> DASH
    UI --> DOCUI
    UI --> CHAT
    UI --> RISK

    UI --> API

    API --> AUTH
    API --> DOC
    API --> POLICY
    API --> FIND
    API --> REPORT

    DOC --> EXTRACT
    EXTRACT --> EVIDENCE
    EVIDENCE --> GAP
    GAP --> ROOT

    AGENT --> EXTRACT
    AGENT --> EVIDENCE
    AGENT --> GAP
    AGENT --> MEMORY
    AGENT --> IMPACT

    MEMORY --> VECTOR
    DOC --> FILES

    AUTH --> PG
    POLICY --> PG
    FIND --> PG
    REPORT --> PG
    MEMORY --> PG
```

*Architecture represents the intended system design. Components will become operational as their backend and AI implementations are completed.*

## 🔄 Core Compliance Workflow

The main workflow connects policy understanding, evidence evaluation, findings, remediation, and verification.

```mermaid
flowchart TD
    A([Start Audit]) --> B["Upload Compliance Policy"]
    B --> C["Extract Policy Content"]
    C --> D["AI Requirement Extraction"]
    D --> E["Generate Structured Requirements"]
    E --> F["Upload Supporting Evidence"]
    F --> G["Process and Extract Evidence"]
    G --> H["Match Evidence to Requirements"]

    H --> I{"Evidence Sufficient?"}

    I -->|Yes| J["Record Supporting Evidence"]
    I -->|No / Unclear| K["Generate Potential Finding"]

    K --> L["Explain Gap and Risk"]
    L --> M["Investigate Historical Findings"]
    M --> N["Recommend Corrective Action"]
    N --> O["Assign Responsible Person"]
    O --> P["Track Remediation"]

    P --> Q["Upload Updated Evidence"]
    Q --> R["Reassess Requirement"]

    R --> S{"Gap Resolved?"}

    S -->|Yes| T["Submit for Human Approval"]
    S -->|No| N

    T --> U["Update Audit Record"]
    J --> V["Generate Audit Report"]
    U --> V

    V --> W([Audit Cycle Completed])
```

## 🤖 AI Intelligence Pipeline

ComplyAI is designed to use specialised, task-oriented AI components rather than relying on a single general-purpose chatbot.

```mermaid
flowchart TD
    INPUT["Policy and Evidence Documents"]

    INPUT --> PRE["Document Processing and Text Extraction"]
    PRE --> CHUNK["Content Segmentation and Metadata"]
    CHUNK --> REQ["Requirement Extraction"]

    REQ --> STRUCT["Structured Requirement Records"]

    STRUCT --> RETRIEVE["Evidence Retrieval"]
    RETRIEVE --> MATCH["Requirement-to-Evidence Matching"]

    MATCH --> ANALYSE["Evidence Sufficiency Analysis"]
    ANALYSE --> GAP["Potential Gap Identification"]

    GAP --> CONTEXT["Historical Audit Context Retrieval"]
    CONTEXT --> ROOT["Root Cause Investigation"]

    ROOT --> RISK["Risk Assessment and Explanation"]
    RISK --> ACTION["Corrective Action Recommendations"]

    ACTION --> REVIEW["Human Review and Approval"]
    REVIEW --> STORE["Store Findings and Outcomes"]

    STORE --> MEMORY["Update Organisational Audit Memory"]
    MEMORY -.-> RETRIEVE
```

### AI Component Responsibilities

| Component | Responsibility |
|---|---|
| Document Intelligence | Extract and process document content |
| Requirement Extractor | Convert policies into structured requirements |
| Evidence Analyzer | Identify relevant supporting information |
| Matching Engine | Associate evidence with requirements |
| Gap Detection Engine | Identify potentially unsatisfied requirements |
| Risk Analyzer | Assess and explain potential risks |
| Root Cause Analyzer | Investigate related findings |
| Audit Memory Agent | Retrieve historical findings and outcomes |
| Policy Impact Analyzer | Identify changes between policy versions |
| Workflow Orchestrator | Coordinate task execution and validation |

AI-generated outputs should be validated, grounded in source material, and subject to appropriate human review.

---

# 🔍 Evidence Traceability: A Core Innovation

One of ComplyAI's central design principles is that every important finding should be explainable.

Instead of producing an unsupported statement such as:

"Cybersecurity training compliance is low."

The system should aim to provide a traceable explanation.

```mermaid
flowchart TD
    A["Compliance Requirement"]
    B["Source Policy Clause"]
    C["Uploaded Evidence"]
    D["Extracted Evidence Content"]
    E["Requirement-Evidence Comparison"]
    F["Analysis and Reasoning"]
    G["Potential Finding"]
    H["Recommended Action"]

    A --> B
    A --> E
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
```

Each finding should ideally retain:

- Requirement identifier.
- Source policy and clause reference.
- Evidence document reference.
- Relevant extracted content.
- Analysis explanation.
- Risk classification.
- Recommended corrective action.
- Review and verification history.

This makes the output more useful to auditors and easier to verify.

---

# 🧠 Persistent Audit Memory & Repeat Issue Intelligence

A compliance platform should not treat every audit as an isolated event.

ComplyAI is designed to retain relevant organisational knowledge between audit cycles.

```mermaid
flowchart TD
    A["Previous Audit"]
    B["Historical Findings"]
    C["Corrective Actions"]
    D["Remediation Outcomes"]
    E["Store Historical Context"]
    F["New Audit"]
    G["Retrieve Similar Findings"]
    H["Compare Historical Patterns"]
    I["Identify Repeat Issues"]
    J["Provide Contextual Insights"]
    K["Human Review"]

    A --> B
    B --> C
    C --> D
    D --> E

    F --> G
    E --> G
    G --> H
    H --> I
    I --> J
    J --> K
```

The purpose is to identify recurring problems, retrieve relevant historical context, and support better-informed future audits.

---

# 🗺️ Risk Map & Risk Intelligence

ComplyAI includes a Risk Map visualisation concept to make risk information easier to interpret.

The dashboard's risk visualisation is intended to evolve beyond static risk summaries into a more interactive view of organisational risk distribution.

Planned capabilities include:

- Risk hotspot visualisation.
- Risk severity indicators.
- Geographic or organisational risk grouping.
- Interactive exploration of risk areas.
- Integration with real risk and location data.
- Filtering by risk category and severity.

**Current limitation:** The map is a visual preview using illustrative data, not a verified live monitoring system.

---

# 🔁 Policy Change Impact Analysis

Policy changes can affect existing requirements, evidence, departments, and previous findings.

ComplyAI aims to identify these relationships before an organisation repeats the entire audit process.

```mermaid
flowchart TD
    A["Previous Policy Version"]
    B["Updated Policy Version"]

    A --> C["Policy Version Comparison"]
    B --> C

    C --> D["Identify Added Requirements"]
    C --> E["Identify Modified Requirements"]
    C --> F["Identify Removed Requirements"]

    D --> G["Affected Requirement Mapping"]
    E --> G
    F --> G

    G --> H["Identify Related Evidence"]
    G --> I["Identify Affected Departments"]
    G --> J["Review Historical Findings"]

    H --> K["Impact Assessment"]
    I --> K
    J --> K

    K --> L["Generate Impact Report"]
    L --> M["Human Review"]
```

---

# 🛠️ Technology Stack

The project is designed using a modern full-stack architecture.

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React | User interface |
| Language | TypeScript | Type-safe frontend development |
| Build Tool | Vite | Frontend development and build |
| Styling | Tailwind CSS | Responsive UI and styling |
| Animations | Framer Motion | UI transitions and animations |
| Icons | Lucide React | Interface icons |
| Backend | Python, FastAPI | REST API and business logic |
| Database | PostgreSQL | Relational data persistence |
| ORM | SQLAlchemy | Database operations |
| Migrations | Alembic | Database schema management |
| Authentication | JWT | Token-based authentication |
| AI Layer | LLM-based intelligence | Document understanding and reasoning |
| Retrieval | Embeddings / pgvector | Semantic retrieval and audit memory |
| Document Processing | PDF, DOCX, XLSX and text extraction | Document ingestion |
| Version Control | Git and GitHub | Source control |

*The technology table describes the intended stack. Integrations should be marked as implemented only after they are operational.*

---

# 🗂️ Proposed Project Structure

```text
compliance-audit-agent/
│
├── frontend/
│   ├── public/
│   │   └── complyai-bg.png
│   │
│   ├── src/
│   │   ├── assets/
│   │   ├── App.tsx
│   │   ├── AuthPage.tsx
│   │   ├── LandingPage.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   │
│   ├── package.json
│   └── package-lock.json
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── ai/
│   │   └── main.py
│   │
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
│
├── .gitignore
└── README.md
```

*The backend tree is a proposed organisation, not a claim that all these files currently exist.*

---

# 🗄️ Proposed Database Design

The database is intended to support users, policies, requirements, evidence, audit findings, and remediation workflows.

### Core Entities

| Entity | Purpose |
|---|---|
| users | User accounts and profiles |
| roles | Role-based permissions |
| documents | Uploaded document metadata |
| policies | Compliance policies |
| policy_versions | Policy version history |
| requirements | Extracted compliance requirements |
| evidence | Supporting evidence records |
| findings | Potential compliance gaps |
| corrective_actions | Remediation tasks |
| audit_records | Audit history |
| memory_entries | Historical audit knowledge |
| conversations | AI assistant conversations |
| chat_messages | Conversation messages |
| reports | Generated audit reports |
| audit_logs | Important system activity |

### Conceptual Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ DOCUMENTS : uploads
    USERS ||--o{ AUDIT_RECORDS : performs
    USERS ||--o{ CORRECTIVE_ACTIONS : assigned

    POLICIES ||--o{ POLICY_VERSIONS : contains
    POLICY_VERSIONS ||--o{ REQUIREMENTS : defines

    REQUIREMENTS ||--o{ EVIDENCE : supported_by
    REQUIREMENTS ||--o{ FINDINGS : generates

    FINDINGS ||--o{ CORRECTIVE_ACTIONS : creates
    AUDIT_RECORDS ||--o{ FINDINGS : records

    DOCUMENTS ||--o{ EVIDENCE : provides
    USERS ||--o{ CONVERSATIONS : owns
    CONVERSATIONS ||--o{ CHAT_MESSAGES : contains

    USERS ||--o{ AUDIT_LOGS : generates
    AUDIT_RECORDS ||--o{ REPORTS : produces
```

*This is a conceptual data model. Actual relationships, constraints, and cardinalities will depend on the implemented database schema.*

---

# 🔐 Security and Responsible AI

Compliance-related decisions can have significant organisational and legal implications. ComplyAI is intended to assist human reviewers, not replace them.

Key principles:

- Secure authentication and role-based access control.
- Protection of sensitive uploaded documents.
- Environment-based configuration and secret management.
- Validation of uploaded file types and sizes.
- Traceability of AI-generated findings.
- Source-grounded explanations.
- Human approval for consequential decisions.
- Audit logging of important actions.
- Clear distinction between missing evidence and confirmed non-compliance.

**Important:** An AI-generated potential gap is not automatically a legal determination of non-compliance. Findings should be reviewed against the applicable requirements and supporting evidence.

---

# 🚀 Getting Started

## Prerequisites

- Node.js and npm
- Python 3.10+
- PostgreSQL (required for the planned backend integration)
- Git

## 1. Clone the Repository

```bash
git clone https://github.com/ZainabMaheen/compliance-audit-agent.git

cd compliance-audit-agent
```

## 2. Run the Frontend

```bash
cd frontend

npm install

npm run dev
```

Open the local development URL printed by Vite, usually:

```text
http://localhost:5173
```

The frontend currently provides the landing page, authentication interface, and dashboard experience.

## 3. Backend Setup

The FastAPI backend and its AI services are part of the planned implementation.

Once the backend entry point, database configuration, and environment variables have been finalised, backend-specific installation and startup instructions will be added here.

Do not commit actual `.env` files, API keys, database passwords, or uploaded confidential documents.

---

# 📊 Development Status

ComplyAI is under active development.

| Module | Status |
|---|---|
| Landing page | ✅ Frontend implemented |
| Authentication interface | ✅ Frontend demo implemented |
| Dashboard interface | ✅ Frontend implemented |
| Compliance overview | ✅ Frontend implemented |
| Document management interface | ✅ Frontend implemented |
| Risk findings and filters | ✅ Frontend implemented |
| Repeat Issue Intelligence | ✅ Frontend interface implemented |
| Organisational AI Memory | ✅ Frontend interface implemented |
| AI Assistant interface | ✅ Frontend interface implemented |
| Floating chatbot shortcut | ✅ Dashboard interface added |
| What-If analysis | ✅ Frontend interface implemented |
| Risk Map | 🟡 Interactive preview with illustrative data |
| Reports interface | ✅ Frontend interface implemented |
| Backend and database integration | 🔄 Integration in progress |
| Live document intelligence | 🔄 Backend integration required |
| Persistent audit memory | 🔄 Backend integration required |
| Live risk intelligence | 🔄 Real data integration required |
| AI-powered compliance analysis | 🔄 AI pipeline integration required |

*Frontend interface availability does not imply that a feature is connected to a production AI service or live organisational data.*

---

# 🔮 Future Scope

- Support for multiple compliance and regulatory frameworks.
- Automated policy requirement extraction.
- Advanced evidence relationship graphs.
- More sophisticated root cause analysis.
- Persistent organisational audit memory.
- Continuous compliance monitoring.
- Predictive identification of recurring organisational risks.
- Enterprise document management integrations.
- Automated evidence collection with appropriate permissions.
- Advanced multi-agent orchestration.
- Compliance analytics across departments.
- Real-time risk data integrations.
- Improved audit benchmarking and reporting.

---

# 🎯 Vision

ComplyAI aims to move organisational compliance from fragmented, reactive, and manual processes towards continuous, explainable, and evidence-driven audit intelligence.

By connecting policies, requirements, evidence, findings, historical knowledge, and remediation outcomes, the platform aims to make compliance management more transparent, structured, and actionable.

**ComplyAI — Understand. Verify. Remediate. Improve.**

---

## 👥 Contributors

Built as a collaborative AI and software engineering project.

Contributions, suggestions, and feedback are welcome.

---

## 📄 License

A license has not yet been specified. Licensing information will be added once the project license is selected.