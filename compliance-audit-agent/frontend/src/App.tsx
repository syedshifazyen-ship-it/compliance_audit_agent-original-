import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { apiFetch } from "./api";
import {
  Activity, AlertTriangle, ArrowUpRight, Bell, BrainCircuit, Bot,
  CheckCircle2, ChevronRight, FileBarChart,
  FileText, Files, LayoutDashboard, Menu, Moon, Plus, Search,
  Send, ShieldCheck, Sparkles, Sun, UploadCloud, X, TrendingUp,
  Repeat2, Lightbulb, GitBranch, History, Eye, 
  ToggleLeft, ToggleRight, 
  MapPin, Crosshair, Building2, Layers, ShieldAlert
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from "recharts";

import LandingPage from "./LandingPage";
import AuthPage from "./AuthPage";

type Page =
  | "Overview"
  | "Live Risk Map"
  | "Documents"
  | "Compliance"
  | "AI Memory"
  | "AI Assistant"
  | "Reports";

type Risk = "High" | "Medium" | "Low";
type FindingStatus = "NEW" | "REPEAT";

type Finding = {
  id: number;
  title: string;
  description: string;
  category: string;
  risk: Risk;
  status: string;
  due: string;
  repeatStatus: FindingStatus;
  firstSeen: string;
  rootCause: string;
  owner: string;
  fix: string;
  workedBefore: boolean;
  evidence: string;
};

type Document = {
  name: string;
  type: string;
  date: string;
  status: string;
  findings?: number;
  newCount?: number;
  repeatCount?: number;
};

const navigation = [
  { name: "Overview" as Page, icon: LayoutDashboard },
  { name: "Live Risk Map" as Page, icon: MapPin },
  { name: "Documents" as Page, icon: Files },
  { name: "Compliance" as Page, icon: ShieldCheck },
  { name: "AI Memory" as Page, icon: BrainCircuit },
  { name: "AI Assistant" as Page, icon: Bot },
  { name: "Reports" as Page, icon: FileBarChart },
];



const chartData = [
  { month: "Jul", score: 48 },
  { month: "Aug", score: 54 },
  { month: "Sep", score: 59 },
  { month: "Oct", score: 63 },
  { month: "Nov", score: 69 },
  { month: "Dec", score: 74 }
];



const initialMemories = [
  {
    title: "Access control review",
    detail: "A previous review identified missing access review evidence.",
    date: "Dec 12, 2026",
    tag: "Previous finding"
  },
  {
    title: "Employee awareness training",
    detail: "Training records were requested during the previous audit cycle.",
    date: "Dec 08, 2026",
    tag: "Audit history"
  },
  {
    title: "Vendor assessment process",
    detail: "Vendor security assessments were included in the review checklist.",
    date: "Dec 02, 2026",
    tag: "Organizational context"
  }
];
function formatDate(value?: string) {
  if (!value) return "—";
  const d = new Date(value);
  return isNaN(d.getTime())
    ? value
    : d.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });
}
function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={i}>{part.slice(2, -2)}</strong>
      : <span key={i}>{part}</span>
  );
}

function MessageText({ text }: { text: string }) {
  const lines = text.split("\n");
  const out: ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const t = lines[i].trim();
        if (!/^\|?[\s:|-]+\|?$/.test(t)) {
          rows.push(t.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
        }
        i++;
      }
      out.push(
        <div key={out.length} style={{ overflowX: "auto", margin: "8px 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr>{rows[0]?.map((c, k) => (
                <th key={k} style={{ textAlign: "left", padding: "6px 10px", borderBottom: "1px solid rgba(211,177,126,0.3)" }}>{inline(c)}</th>
              ))}</tr>
            </thead>
            <tbody>
              {rows.slice(1).map((r, ri) => (
                <tr key={ri}>{r.map((c, k) => (
                  <td key={k} style={{ padding: "6px 10px", verticalAlign: "top", borderBottom: "1px solid rgba(211,177,126,0.12)" }}>{inline(c)}</td>
                ))}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      out.push(<div key={out.length} style={{ paddingLeft: 12 }}>• {inline(line.replace(/^[-*]\s+/, ""))}</div>);
    } else if (line) {
      out.push(<p key={out.length} style={{ margin: "6px 0" }}>{inline(line)}</p>);
    }
    i++;
  }
  return <>{out}</>;
}

function Dashboard() {
  const [page, setPage] = useState<Page>("Overview");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [whatIfLoading, setWhatIfLoading] = useState(false);


  const [findings, setFindings] = useState<Finding[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [question, setQuestion] = useState("");
  const [assistantMode, setAssistantMode] = useState<"Ask" | "What-If">("Ask");
  const [memoryEnabled, setMemoryEnabled] = useState(true);
  const [whatIfResult, setWhatIfResult] = useState<string | null>(null);
  const [selectedFix, setSelectedFix] = useState<number | null>(null);
  const [reportReady, setReportReady] = useState(false);
  const [uploadResult, setUploadResult] = useState<Document | null>(null);
  const [memories] = useState(initialMemories);
  const [memoryHistory, setMemoryHistory] = useState<any[]>([]);
  const [recurring, setRecurring] = useState<
    { title: string; documents: number; document_ids: string }[]
  >([]);
  


  async function loadMemory() {
    try {
      const [history, repeats] = await Promise.all([
        apiFetch("/memory/history"),
        apiFetch("/memory/recurring"),
      ]);
      setMemoryHistory(Array.isArray(history) ? history : []);
      setRecurring(Array.isArray(repeats) ? repeats : []);
    } catch (e) {
      console.error("Could not load memory", e);
    }
  }

  const fileInput = useRef<HTMLInputElement>(null);
    async function loadFindings() {
      try {
        const data = await apiFetch("/compliance/findings");
        const list: any[] = Array.isArray(data) ? data : data.findings ?? [];
        setFindings(
          list.map((f, i): Finding => {
            const rawRisk = String(f.risk ?? f.severity ?? "medium").toLowerCase();
            return {
              id: f.id ?? i + 1,
              title: f.title ?? f.name ?? "Untitled finding",
              description: f.description ?? f.detail ?? "",
              category: f.category ?? "General",
              risk: rawRisk.startsWith("h") ? "High" : rawRisk.startsWith("l") ? "Low" : "Medium",
              status: f.status ?? "Open",
              due: f.due ?? f.due_date ?? "—",
              repeatStatus: (f.seen_before || f.repeat || f.is_repeat || f.repeatStatus === "REPEAT") ? "REPEAT" : "NEW",
              firstSeen: f.first_seen ?? f.firstSeen ?? "—",
              rootCause: f.root_cause ?? f.rootCause ?? "Unknown",
              owner: f.owner ?? "Unassigned",
              fix: f.fix ?? f.recommendation ?? "No recommendation recorded.",
              workedBefore: Boolean(f.worked_before ?? f.workedBefore),
              evidence: f.evidence ?? f.source ?? "—",
            };
          })
        );
      } catch (e) {
        console.error("Could not load findings", e);
      }
    }
      async function loadDocuments() {
        try {
          const data = await apiFetch("/documents");
          const list: any[] = Array.isArray(data) ? data : data.documents ?? [];
          setDocuments(
            list.map((d): Document => ({
              name: d.name ?? d.filename ?? "Untitled",
              type: d.type ?? "Document",
              date: formatDate(d.uploaded_at ?? d.date),
              status: d.status ?? "Uploaded",
              findings: d.findings,
              newCount: d.new_count,
              repeatCount: d.repeat_count,
            }))
          );
        } catch (e) {
          console.error("Could not load documents", e);
        }
      }


    useEffect(() => {
      loadFindings();
      loadDocuments();
      loadMemory();
    }, []);

  const [messages, setMessages] = useState<
    { role: string; text: string }[]
  >([
    {
      role: "assistant",
      text: "Hello! I'm your compliance assistant. Ask me about policies, findings, evidence or recurring issues. You can also use What-If mode to explore a scenario."
    }
  ]);

  const filteredFindings = useMemo(() => {
    return findings.filter((item) => {
      const matchesFilter = filter === "All" || item.risk === filter;

      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase()) ||
        item.rootCause.toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [findings, filter, search]);

  const highCount = findings.filter((f) => f.risk === "High").length;
  const mediumCount = findings.filter((f) => f.risk === "Medium").length;
  const lowCount = findings.filter((f) => f.risk === "Low").length;
  const repeatCount = findings.filter((f) => f.repeatStatus === "REPEAT").length;

  async function uploadFiles(files: FileList | null) {
    if (!files || files.length === 0) return;

    for (const file of Array.from(files)) {
      const form = new FormData();
      form.append("file", file);
      try {
        await apiFetch("/documents/upload", { method: "POST", body: form });
      } catch (e) {
        alert("Upload failed: " + (e instanceof Error ? e.message : ""));
        return;
      }
    }

    const additions: Document[] = Array.from(files).map((file) => ({
      name: file.name,
      type: file.name.toLowerCase().includes("policy") ? "Policy" : "Document",
      date: new Date().toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }),
      status: "Uploaded"
    }));

    setDocuments((current) => [...additions, ...current]);
    setUploadResult(additions[0]);
    loadFindings();
  }

  function previewAnalysis() {
    if (!uploadResult) return;

    const result: Document = {
      ...uploadResult,
      status: "Preview analyzed",
      findings: 3,
      newCount: 2,
      repeatCount: 1
    };

    setDocuments((current) =>
      current.map((doc) =>
        doc.name === uploadResult.name ? result : doc
      )
    );

    setUploadResult(result);
  }

  
  async function sendMessage() {
    const trimmed = question.trim();
    if (!trimmed || sending) return;

    setMessages((c) => [...c, { role: "user", text: trimmed }]);
    setQuestion("");
    setSending(true);

    try {
      const res = await apiFetch("/chat", {
        method: "POST",
        body: JSON.stringify({ message: trimmed, use_memory: memoryEnabled }),
      });
      let text = typeof res === "string" ? res : res.reply ?? res.answer ?? JSON.stringify(res);
      if (res?.memory_error) text += "\n\n(Memory unavailable for this answer.)";
      setMessages((c) => [...c, { role: "assistant", text }]);
    } catch (e) {
      setMessages((c) => [...c, { role: "assistant", text: "Error: " + (e instanceof Error ? e.message : "request failed") }]);
    } finally {
      setSending(false);
    }
  }




  async function runWhatIf() {
    const t = question.trim();
    if (!t) return;
    setWhatIfLoading(true);
    setWhatIfResult(null);
    try {
      const res = await apiFetch("/chat", {
        method: "POST",
        body: JSON.stringify({
          message: `What-if scenario: ${t}\nList the likely compliance issues with likelihood, suggested fixes, warnings, and evidence references.`,
          use_memory: memoryEnabled,
        }),
      });
      setWhatIfResult(typeof res === "string" ? res : res.reply ?? JSON.stringify(res));
    } catch {
      setWhatIfResult("Error: request failed. Check that the backend is running.");
    } finally {
      setWhatIfLoading(false);
    }
  }


  function generateReport() {
    setReportReady(true);
  }

  function changePage(nextPage: Page) {
    setPage(nextPage);
    setSidebarOpen(false);
  }

  function resolveFinding(id: number) {
    setFindings((current) => current.filter((item) => item.id !== id));
  }

  return (
    <div className="app-shell" data-theme={theme}>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="ambient-grid" />

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><ShieldCheck size={23} /></div>
          <div>
            <div className="brand-name">Comply<span>AI</span></div>
            <div className="brand-caption">INTELLIGENT COMPLIANCE</div>
          </div>
          <button className="mobile-close icon-button" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar">
            <X size={18} />
          </button>
        </div>

        <div className="workspace-label">IT COMPLIANCE</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-item ${page === item.name ? "nav-active" : ""}`}
                onClick={() => changePage(item.name)}
              >
                <Icon size={18} />
                <span>{item.name}</span>
                {page === item.name && <ChevronRight className="nav-chevron" size={15} />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="ai-sidebar-card">
            <div className="small-orb"><Sparkles size={18} /></div>
            <div className="ai-card-title">AI Intelligence</div>
            <p>Your IT compliance environment is ready for analysis.</p>
            <button onClick={() => changePage("AI Assistant")}>
              Open assistant <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="profile-row">
            <div className="profile-avatar">U</div>
            <div className="profile-info">
              <strong>IT AUDIT Admin</strong>
              <span>Administrator</span>
            </div>
            <div className="live-dot" />
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <button className="mobile-backdrop" onClick={() => setSidebarOpen(false)} aria-label="Close navigation" />
      )}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu icon-button" onClick={() => setSidebarOpen(true)} aria-label="Open navigation">
              <Menu size={19} />
            </button>
            <div>
              <div className="breadcrumb">IT Compliance <span>/</span> {page}</div>
              <div className="topbar-title">{page}</div>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="system-status"><span className="live-dot" /> SYSTEM ACTIVE</div>
            <button className="icon-button theme-toggle" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="Toggle theme">
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="icon-button notification-button" aria-label="Notifications">
              <Bell size={18} /><span className="notification-dot" />
            </button>
            <div className="top-avatar">U</div>
          </div>
        </header>

        <div className="page-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={page}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {page === "Overview" && (
                <Overview
                  findings={findings}
                  highCount={highCount}
                  mediumCount={mediumCount}
                  lowCount={lowCount}
                  repeatCount={repeatCount}
                  memories={memories}
                  onNavigate={changePage}
                />
              )}

              {page === "Live Risk Map" && (
                <RiskMap findings={findings} onNavigate={changePage} />
              )}

              {page === "Documents" && (
                <Documents
                  documents={documents}
                  fileInput={fileInput}
                  uploadResult={uploadResult}
                  onUpload={uploadFiles}
                  onChooseFile={() => fileInput.current?.click()}
                  onAnalyze={previewAnalysis}
                />
              )}

              {page === "Compliance" && (
                <Compliance
                  findings={filteredFindings}
                  filter={filter}
                  setFilter={setFilter}
                  search={search}
                  setSearch={setSearch}
                  onResolve={resolveFinding}
                  selectedFix={selectedFix}
                  setSelectedFix={setSelectedFix}
                />
              )}

              {page === "AI Memory" && (
                <Memory
                  history={memoryHistory}
                  recurring={recurring}
                  memoryEnabled={memoryEnabled}
                />
              )}

              {page === "AI Assistant" && (
                <Assistant
                  messages={messages}
                  question={question}
                  setQuestion={setQuestion}
                  onSend={sendMessage}
                  mode={assistantMode}
                  setMode={setAssistantMode}
                  memoryEnabled={memoryEnabled}
                  setMemoryEnabled={setMemoryEnabled}
                  whatIfResult={whatIfResult}
                  onWhatIf={runWhatIf}
                  whatIfLoading={whatIfLoading}
                  sending={sending}

                />
              )}

              {page === "Reports" && (
                <Reports
                  reportReady={reportReady}
                  onGenerate={generateReport}
                  findings={findings}
                  repeatCount={repeatCount}
                  memories={memories}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <footer className="footer">
          <span>ComplyAI <span className="footer-dot">•</span> Intelligent Compliance</span>
        </footer>
      </main>

      {/* FLOATING CHATBOT */}
      <div className="floating-chat-wrapper">
        <AnimatePresence>
          {chatOpen && (
            <motion.div
              className="floating-chat-panel"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <div className="floating-chat-header">
                <div className="floating-chat-heading">
                  <div className="floating-chat-avatar">
                    <Bot size={19} />
                  </div>
                  <div>
                    <strong>ComplyAI Assistant</strong>
                    <span><span className="live-dot" /> Ready to assist</span>
                  </div>
                </div>

                <button
                  className="icon-button"
                  onClick={() => setChatOpen(false)}
                  aria-label="Close chatbot"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="floating-chat-messages">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`chat-line ${message.role === "user" ? "chat-line-user" : ""}`}
                  >
                    {message.role === "assistant" && (
                      <div className="chat-avatar">
                        <Sparkles size={14} />
                      </div>
                    )}
                    <div className={`chat-bubble ${message.role === "user" ? "chat-user" : "chat-ai"}`}>
                      <MessageText text={message.text} />
                    </div>
                  </div>
                ))}
              </div>

              <form
                className="floating-chat-composer"
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
              >
                <input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask ComplyAI anything..."
                  aria-label="Ask ComplyAI"
                />
                <button
                  type="submit"
                  className="send-button"
                  disabled={!question.trim()}
                  aria-label="Send message"
                >
                  <Send size={17} />
                </button>
              </form>

              <div className="floating-chat-footer">
                Compliance assistance 
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          className={`floating-chat-button ${chatOpen ? "chat-button-open" : ""}`}
          onClick={() => setChatOpen((current) => !current)}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          aria-label={chatOpen ? "Close AI assistant" : "Open AI assistant"}
        >
          {chatOpen ? <X size={23} /> : <Bot size={24} />}
          {!chatOpen && <span className="chat-pulse" />}
        </motion.button>
      </div>
    </div>
  );
}

function PageHeading({
  eyebrow, title, description, action
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action && <div className="heading-action">{action}</div>}
    </div>
  );
}

function StatCard({
  label, value, note, icon: Icon
}: {
  label: string;
  value: string;
  note: string;
  icon: typeof ShieldCheck;
}) {
  return (
    <motion.div className="glass-panel stat-card" whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
      <div className="stat-top">
        <div className="stat-icon gold"><Icon size={19} /></div>
        <span className="stat-note"><TrendingUp size={13} /> {note}</span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </motion.div>
  );
}

function RiskBadge({ risk }: { risk: Risk }) {
  return <span className={`risk-pill ${risk.toLowerCase()}`}>{risk} Risk</span>;
}

function PreviewLabel() {
  return <span className="demo-label">system documents</span>;
}
function downloadFindingsCsv(findings: object[]) {
  if (findings.length === 0) return;

  const rows = findings as Record<string, unknown>[];
  const headers = Object.keys(rows[0]);

  const escapeCell = (value: unknown) => {
    const text =
      value === null || value === undefined
        ? ""
        : typeof value === "object"
          ? JSON.stringify(value)
          : String(value);
    return `"${text.replace(/"/g, '""')}"`;
  };

  const lines = rows.map((row) =>
    headers.map((header) => escapeCell(row[header])).join(",")
  );
  const csv = [headers.join(","), ...lines].join("\r\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `compliance-findings-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/* ==========================================
   LIVE RISK MAP
========================================== */

function RiskMap({
  findings,
  onNavigate
}: {
  findings: Finding[];
  onNavigate: (page: Page) => void;
}) {
  const [selectedId, setSelectedId] = useState<number | null>(findings[0]?.id ?? null);
  const [riskFilter, setRiskFilter] = useState("All");

  const mapLocations = [
    { id: 1, x: 23, y: 27, department: "IT Security", category: "Access Control" },
    { id: 2, x: 72, y: 23, department: "Human Resources", category: "Human Resources" },
    { id: 3, x: 35, y: 73, department: "Infrastructure", category: "Business Continuity" },
    { id: 4, x: 78, y: 68, department: "Vendor Management", category: "Third-party Risk" }
  ];

  const mapPoints = findings.map((finding, index) => {
    const spot = mapLocations[index % mapLocations.length];
    return {
      ...spot,
      id: finding.id,
      department:
        finding.owner && finding.owner !== "Unassigned"
          ? finding.owner
          : finding.category,
      finding,
    };
  });


  const visiblePoints = mapPoints.filter((point) =>
    riskFilter === "All" || point.finding?.risk === riskFilter
  );

  const selectedPoint = mapPoints.find((point) => point.finding?.id === selectedId);
  const selectedFinding = selectedPoint?.finding ?? mapPoints[0]?.finding;

  const high = findings.filter((finding) => finding.risk === "High").length;
  const medium = findings.filter((finding) => finding.risk === "Medium").length;
  const low = findings.filter((finding) => finding.risk === "Low").length;

  const riskPercent = (count: number) =>
    findings.length ? `${(count / findings.length) * 100}%` : "0%";

  return (
    <div className="riskmap-page">
      <style>{`
        .riskmap-page { color: var(--text); }
        .riskmap-page .riskmap-heading {
          display:flex; justify-content:space-between; align-items:flex-start;
          gap:20px; margin-bottom:25px; flex-wrap:wrap;
        }
        .riskmap-page .riskmap-kicker {
          color:var(--gold,#d3ad78); font-size:10px; font-weight:700;
          letter-spacing:2px; margin-bottom:12px;
        }
        .riskmap-page .riskmap-heading h1 {
          font-family:Georgia,serif; font-size:clamp(30px,4vw,43px);
          font-weight:400; margin:0 0 9px;
        }
        .riskmap-page .riskmap-heading p {
          color:var(--muted); font-size:13px; line-height:1.7; margin:0;
        }
        .riskmap-page .riskmap-live {
          display:flex; align-items:center; gap:8px; padding:9px 13px;
          border:1px solid rgba(211,173,120,.25); border-radius:30px;
          color:var(--gold,#d3ad78); font-size:10px; letter-spacing:1px;
          background:rgba(211,173,120,.06); white-space:nowrap;
        }
        .riskmap-page .riskmap-stats {
          display:grid; grid-template-columns:repeat(4,minmax(0,1fr));
          gap:13px; margin-bottom:18px;
        }
        .riskmap-page .riskmap-stat {
          min-width:0; padding:17px 18px; border:1px solid var(--border,rgba(211,173,120,.16));
          border-radius:15px; background:var(--panel,rgba(255,255,255,.035));
        }
        .riskmap-page .riskmap-stat-label {
          color:var(--muted); font-size:11px; margin-bottom:12px;
        }
        .riskmap-page .riskmap-stat-value {
          font-family:Georgia,serif; font-size:29px; line-height:1;
        }
        .riskmap-page .riskmap-stat-value.high { color:#e47e75; }
        .riskmap-page .riskmap-stat-value.medium { color:#d9ad67; }
        .riskmap-page .riskmap-stat-value.low { color:#7fb59a; }
        .riskmap-page .riskmap-main-grid {
          display:grid; grid-template-columns:minmax(0,1.65fr) minmax(260px,.8fr);
          gap:16px; align-items:stretch;
        }
        .riskmap-page .riskmap-card {
          border:1px solid var(--border,rgba(211,173,120,.16));
          border-radius:17px; background:var(--panel,rgba(255,255,255,.035));
          padding:20px; min-width:0;
        }
        .riskmap-page .riskmap-card-head {
          display:flex; justify-content:space-between; align-items:center;
          gap:12px; flex-wrap:wrap; margin-bottom:15px;
        }
        .riskmap-page .riskmap-card-head h3 {
          font-family:Georgia,serif; font-size:20px; font-weight:400; margin:0 0 5px;
        }
        .riskmap-page .riskmap-card-head p {
          font-size:11px; color:var(--muted); margin:0;
        }
        .riskmap-page .riskmap-filters { display:flex; gap:6px; flex-wrap:wrap; }
        .riskmap-page .riskmap-filter {
          border:1px solid var(--border,rgba(211,173,120,.2)); border-radius:20px;
          background:transparent; color:var(--muted); padding:6px 10px;
          font-size:10px; cursor:pointer;
        }
        .riskmap-page .riskmap-filter.active {
          color:var(--gold,#d3ad78); border-color:rgba(211,173,120,.55);
          background:rgba(211,173,120,.1);
        }
        .riskmap-page .riskmap-canvas {
          position:relative; min-height:390px; overflow:hidden;
          border:1px solid rgba(211,173,120,.13); border-radius:14px;
          background:
            radial-gradient(ellipse at 50% 45%,rgba(198,161,109,.12),transparent 65%),
            linear-gradient(rgba(211,173,120,.035) 1px,transparent 1px),
            linear-gradient(90deg,rgba(211,173,120,.035) 1px,transparent 1px),
            rgba(8,12,15,.20);
          background-size:auto,32px 32px,32px 32px,auto;
        }
        .riskmap-page .riskmap-canvas:before {
          content:""; position:absolute; inset:8% 8%; border:1px dashed rgba(211,173,120,.12);
          border-radius:48% 35% 45% 32%; transform:rotate(-8deg);
        }
        .riskmap-page .riskmap-canvas:after {
          content:""; position:absolute; width:65%; height:65%; left:17%; top:17%;
          border:1px solid rgba(211,173,120,.10); border-radius:50%;
          box-shadow:0 0 0 35px rgba(211,173,120,.025),0 0 0 70px rgba(211,173,120,.018);
          pointer-events:none;
        }
        .riskmap-page .riskmap-connectors {
          position:absolute; inset:0; width:100%; height:100%; z-index:1;
        }
        .riskmap-page .riskmap-node {
          position:absolute; z-index:3; transform:translate(-50%,-50%);
          display:flex; flex-direction:column; align-items:center; gap:7px;
          border:0; background:transparent; cursor:pointer; color:var(--text);
          min-width:90px;
        }
        .riskmap-page .riskmap-node-dot {
          width:43px; height:43px; display:grid; place-items:center;
          border-radius:50%; border:1px solid currentColor;
          background:rgba(16,14,11,.9); box-shadow:0 0 0 7px rgba(255,255,255,.025);
          transition:transform .2s,box-shadow .2s;
        }
        .riskmap-page .riskmap-node:hover .riskmap-node-dot,
        .riskmap-page .riskmap-node.selected .riskmap-node-dot {
          transform:scale(1.13); box-shadow:0 0 0 9px rgba(255,255,255,.055),0 0 25px currentColor;
        }
        .riskmap-page .riskmap-node.high { color:#e47e75; }
        .riskmap-page .riskmap-node.medium { color:#d9ad67; }
        .riskmap-page .riskmap-node.low { color:#7fb59a; }
        .riskmap-page .riskmap-node-label {
          max-width:120px; padding:5px 8px; border:1px solid rgba(211,173,120,.15);
          border-radius:7px; background:rgba(13,12,10,.88);
          color:#e8ddce; font-size:10px; white-space:nowrap;
        }
        .riskmap-page .riskmap-map-caption {
          position:absolute; left:14px; bottom:12px; z-index:2;
          color:rgba(211,173,120,.55); font-size:9px; letter-spacing:1.5px;
        }
        .riskmap-page .riskmap-legend {
          display:flex; gap:17px; flex-wrap:wrap; margin-top:14px;
          color:var(--muted); font-size:10px;
        }
        .riskmap-page .riskmap-legend span { display:flex; align-items:center; gap:7px; }
        .riskmap-page .riskmap-legend i {
          width:8px; height:8px; border-radius:50%; display:inline-block;
        }
        .riskmap-page .riskmap-detail {
          display:flex; flex-direction:column; gap:15px;
        }
        .riskmap-page .riskmap-detail-icon {
          width:43px; height:43px; border-radius:13px;
          display:grid; place-items:center; color:var(--gold,#d3ad78);
          background:rgba(211,173,120,.1); border:1px solid rgba(211,173,120,.2);
        }
        .riskmap-page .riskmap-detail h3 {
          font-family:Georgia,serif; font-size:21px; font-weight:400; margin:0;
        }
        .riskmap-page .riskmap-detail p {
          color:var(--muted); font-size:12px; line-height:1.7; margin:0;
        }
        .riskmap-page .riskmap-detail-row {
          display:flex; justify-content:space-between; gap:12px;
          padding:11px 0; border-bottom:1px solid var(--border,rgba(211,173,120,.12));
          font-size:11px;
        }
        .riskmap-page .riskmap-detail-row span { color:var(--muted); }
        .riskmap-page .riskmap-detail-row strong { text-align:right; font-weight:500; }
        .riskmap-page .riskmap-risk-label {
          display:inline-flex; align-items:center; gap:7px; width:max-content;
          padding:6px 9px; border-radius:20px; font-size:10px;
          border:1px solid currentColor;
        }
        .riskmap-page .riskmap-risk-label.high { color:#e47e75; background:rgba(228,126,117,.08); }
        .riskmap-page .riskmap-risk-label.medium { color:#d9ad67; background:rgba(217,173,103,.08); }
        .riskmap-page .riskmap-risk-label.low { color:#7fb59a; background:rgba(127,181,154,.08); }
        .riskmap-page .riskmap-action {
          display:flex; justify-content:center; align-items:center; gap:8px;
          border:1px solid rgba(211,173,120,.35); border-radius:10px;
          padding:11px 13px; color:var(--gold,#d3ad78);
          background:rgba(211,173,120,.08); font-size:11px; cursor:pointer;
          transition:background .2s;
        }
        .riskmap-page .riskmap-action:hover { background:rgba(211,173,120,.16); }
        .riskmap-page .riskmap-bottom {
          display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-top:16px;
        }
        .riskmap-page .riskmap-distribution-row { margin-top:17px; }
        .riskmap-page .riskmap-distribution-label {
          display:flex; justify-content:space-between; font-size:11px; margin-bottom:8px;
        }
        .riskmap-page .riskmap-track {
          height:7px; border-radius:10px; overflow:hidden;
          background:rgba(140,140,140,.13);
        }
        .riskmap-page .riskmap-track-fill { height:100%; border-radius:10px; }
        .riskmap-page .riskmap-department {
          display:flex; align-items:center; gap:11px; padding:12px 0;
          border-bottom:1px solid var(--border,rgba(211,173,120,.1));
        }
        .riskmap-page .riskmap-department:last-child { border:0; }
        .riskmap-page .riskmap-dept-icon {
          width:34px; height:34px; display:grid; place-items:center;
          border:1px solid rgba(211,173,120,.17); border-radius:10px;
          color:var(--gold,#d3ad78); background:rgba(211,173,120,.06);
        }
        .riskmap-page .riskmap-dept-info { flex:1; min-width:0; }
        .riskmap-page .riskmap-dept-info strong { display:block; font-size:11px; font-weight:600; }
        .riskmap-page .riskmap-dept-info span { display:block; margin-top:4px; font-size:10px; color:var(--muted); }
        .riskmap-page .riskmap-dept-count { font-size:12px; font-weight:600; }
        .riskmap-page .riskmap-empty {
          min-height:220px; display:grid; place-items:center; text-align:center;
          color:var(--muted); font-size:12px; padding:20px;
        }
        .riskmap-page .riskmap-note {
          display:flex; gap:9px; align-items:flex-start; margin-top:16px;
          color:var(--muted); font-size:10px; line-height:1.6;
        }
        @media(max-width:1050px) {
          .riskmap-page .riskmap-main-grid { grid-template-columns:1fr; }
        }
        @media(max-width:700px) {
          .riskmap-page .riskmap-stats { grid-template-columns:repeat(2,minmax(0,1fr)); }
          .riskmap-page .riskmap-bottom { grid-template-columns:1fr; }
          .riskmap-page .riskmap-canvas { min-height:340px; }
          .riskmap-page .riskmap-node-label { font-size:9px; max-width:95px; }
          .riskmap-page .riskmap-node-dot { width:36px; height:36px; }
        }
      `}</style>

      <div className="riskmap-heading">
        <div>
          <div className="riskmap-kicker">SPATIAL RISK INTELLIGENCE</div>
          <h1>Live Risk Map</h1>
          <p>Explore compliance exposure across departments and investigate individual risk areas.</p>
        </div>
        <div className="riskmap-live">
          <span className="live-dot" />
          LIVE RISK DATA 
        </div>
      </div>

      <div className="riskmap-stats">
        <div className="riskmap-stat">
          <div className="riskmap-stat-label">Mapped findings</div>
          <div className="riskmap-stat-value">{findings.length}</div>
        </div>
        <div className="riskmap-stat">
          <div className="riskmap-stat-label">High-risk areas</div>
          <div className="riskmap-stat-value high">{high}</div>
        </div>
        <div className="riskmap-stat">
          <div className="riskmap-stat-label">Medium-risk areas</div>
          <div className="riskmap-stat-value medium">{medium}</div>
        </div>
        <div className="riskmap-stat">
          <div className="riskmap-stat-label">Low-risk areas</div>
          <div className="riskmap-stat-value low">{low}</div>
        </div>
      </div>

      <div className="riskmap-main-grid">
        <section className="riskmap-card">
          <div className="riskmap-card-head">
            <div>
              <h3>Risk landscape</h3>
              <p>Select a marker to inspect its associated finding.</p>
            </div>
            <div className="riskmap-filters">
              {["All", "High", "Medium", "Low"].map((risk) => (
                <button
                  key={risk}
                  className={`riskmap-filter ${riskFilter === risk ? "active" : ""}`}
                  onClick={() => setRiskFilter(risk)}
                >
                  {risk}
                </button>
              ))}
            </div>
          </div>

          <div className="riskmap-canvas">
            <svg className="riskmap-connectors" viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <linearGradient id="riskMapLine" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#d3ad78" stopOpacity=".08" />
                  <stop offset="50%" stopColor="#d3ad78" stopOpacity=".55" />
                  <stop offset="100%" stopColor="#d3ad78" stopOpacity=".08" />
                </linearGradient>
              </defs>
              <path d="M23 27 L50 48 L72 23 M50 48 L35 73 M50 48 L78 68" fill="none" stroke="url(#riskMapLine)" strokeWidth=".35" strokeDasharray="1.5 1.5" />
              <circle cx="50" cy="48" r="2.1" fill="#d3ad78" fillOpacity=".6" />
              <circle cx="50" cy="48" r="5" fill="none" stroke="#d3ad78" strokeOpacity=".25" strokeWidth=".3" />
            </svg>

            {visiblePoints.length === 0 ? (
              <div className="riskmap-empty">No findings match this risk filter.</div>
            ) : visiblePoints.map((point) => {
              const finding = point.finding!;
              const isSelected = selectedFinding?.id === finding.id;

              return (
                <button
                  key={finding.id}
                  className={`riskmap-node ${finding.risk.toLowerCase()} ${isSelected ? "selected" : ""}`}
                  style={{ left: `${point.x}%`, top: `${point.y}%` }}
                  onClick={() => setSelectedId(finding.id)}
                  aria-label={`Select ${point.department} ${finding.risk} risk`}
                >
                  <span className="riskmap-node-dot">
                    {finding.risk === "High" ? <ShieldAlert size={18} /> : finding.risk === "Medium" ? <AlertTriangle size={17} /> : <CheckCircle2 size={17} />}
                  </span>
                  <span className="riskmap-node-label">{point.department}</span>
                </button>
              );
            })}

            <div className="riskmap-map-caption">COMPLIANCE EXPOSURE · DEPARTMENT VIEW</div>
          </div>

          <div className="riskmap-legend">
            <span><i style={{ background: "#e47e75" }} /> High risk</span>
            <span><i style={{ background: "#d9ad67" }} /> Medium risk</span>
            <span><i style={{ background: "#7fb59a" }} /> Low risk</span>
          </div>
        </section>

        <section className="riskmap-card riskmap-detail">
          <div className="riskmap-card-head">
            <div>
              <h3>Selected risk area</h3>
              <p>Finding intelligence and ownership</p>
            </div>
            <Crosshair size={19} color="#d3ad78" />
          </div>

          {selectedFinding ? (
            <>
              <div className="riskmap-detail-icon"><Building2 size={21} /></div>
              <span className={`riskmap-risk-label ${selectedFinding.risk.toLowerCase()}`}>
                <AlertTriangle size={13} /> {selectedFinding.risk} risk
              </span>
              <h3>{selectedFinding.title}</h3>
              <p>{selectedFinding.description}</p>

              <div className="riskmap-detail-row"><span>Category</span><strong>{selectedFinding.category}</strong></div>
              <div className="riskmap-detail-row"><span>Owner</span><strong>{selectedFinding.owner}</strong></div>
              <div className="riskmap-detail-row"><span>Status</span><strong>{selectedFinding.status}</strong></div>
              <div className="riskmap-detail-row"><span>First identified</span><strong>{selectedFinding.firstSeen}</strong></div>
              <div className="riskmap-detail-row"><span>Issue history</span><strong>{selectedFinding.repeatStatus}</strong></div>
              <div className="riskmap-detail-row"><span>Due date</span><strong>{selectedFinding.due}</strong></div>

              <button className="riskmap-action" onClick={() => onNavigate("Compliance")}>
                View full compliance finding <ArrowUpRight size={14} />
              </button>
            </>
          ) : (
            <div className="riskmap-empty">No risk areas are currently available.</div>
          )}
        </section>
      </div>

      <div className="riskmap-bottom">
        <section className="riskmap-card">
          <div className="riskmap-card-head">
            <div><h3>Risk distribution</h3><p>Share of mapped findings by severity</p></div>
            <Layers size={19} color="#d3ad78" />
          </div>

          {[
            { label: "High risk", count: high, color: "#e47e75" },
            { label: "Medium risk", count: medium, color: "#d9ad67" },
            { label: "Low risk", count: low, color: "#7fb59a" }
          ].map((item) => (
            <div className="riskmap-distribution-row" key={item.label}>
              <div className="riskmap-distribution-label">
                <span>{item.label}</span>
                <strong>{item.count} · {riskPercent(item.count)}</strong>
              </div>
              <div className="riskmap-track">
                <div className="riskmap-track-fill" style={{ width: riskPercent(item.count), background: item.color }} />
              </div>
            </div>
          ))}
        </section>

        <section className="riskmap-card">
          <div className="riskmap-card-head">
            <div><h3>Department exposure</h3><p>Areas linked to current findings</p></div>
            <Building2 size={19} color="#d3ad78" />
          </div>

          {mapPoints.length ? mapPoints.map((point) => (
            <button
              className="riskmap-department"
              key={point.finding!.id}
              onClick={() => setSelectedId(point.finding!.id)}
              style={{
                width: "100%",
                background: "transparent",
                borderLeft: selectedId === point.finding!.id ? "2px solid #d3ad78" : "2px solid transparent",
                textAlign: "left",
                cursor: "pointer",
                color: "inherit"
              }}
            >
              <div className="riskmap-dept-icon"><Building2 size={16} /></div>
              <div className="riskmap-dept-info">
                <strong>{point.department}</strong>
                <span>{point.finding!.category}</span>
              </div>
              <span className="riskmap-dept-count" style={{
                color: point.finding!.risk === "High" ? "#e47e75" : point.finding!.risk === "Medium" ? "#d9ad67" : "#7fb59a"
              }}>
                {point.finding!.risk}
              </span>
            </button>
          )) : (
            <div className="riskmap-empty">No department findings to display.</div>
          )}
        </section>
      </div>

      
    </div>
  );
}

/* ==========================================
   OVERVIEW
========================================== */

function Overview({
  findings, highCount, mediumCount, lowCount, repeatCount, memories, onNavigate
}: {
  findings: Finding[];
  highCount: number;
  mediumCount: number;
  lowCount: number;
  repeatCount: number;
  memories: typeof initialMemories;
  onNavigate: (page: Page) => void;
}) { 
  const total = findings.length;
  const readiness = total === 0 ? 0 : Math.round(((total - highCount) / total) * 100);
  const needsReview = 100 - readiness;
  const chartPoints = [...chartData.slice(0, -1), { month: "Dec", score: readiness }];

  return (
    <>
      <PageHeading
        eyebrow="YOUR COMPLIANCE COMMAND CENTER"
        title={`${new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 17 ? "Good afternoon" : "Good evening"}, Admin`}
        description="Monitor audit findings, recurring issues and organizational knowledge."
      />

      <section className="stats-grid">
        <StatCard label="Compliance Readiness" value={`${readiness}%`} note="Current score" icon={ShieldCheck} />
        <StatCard label="Documents Analyzed" value="28" note="Document records" icon={FileText} />
        <StatCard label="Potential Gaps" value={String(findings.length)} note="Needs review" icon={AlertTriangle} />
        <StatCard label="Repeat Issues" value={String(repeatCount)} note="Historical matches" icon={Repeat2} />
      </section>

      <section className="overview-grid">
        <div className="glass-panel chart-panel">
          <div className="panel-heading">
            <div>
              <div className="panel-title">Readiness overview</div>
              <div className="panel-subtitle">Readiness trend · Last 6 months</div>
            </div>
            <span className="chart-tag">{readiness - chartData[0].score >= 0 ? "+" : ""}{readiness - chartData[0].score}% overall</span>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartPoints} margin={{ top: 12, right: 12, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="readinessGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D3AD78" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#D3AD78" stopOpacity={0.015} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(211, 177, 126, 0.13)" strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 11 }} dy={10} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 10 }} tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={{ backgroundColor: "var(--tooltip-bg)", border: "1px solid rgba(211, 177, 126, 0.3)", borderRadius: "12px", color: "var(--text)" }} formatter={(value) => [`${value}%`, "Readiness"]} />
                <Area type="monotone" dataKey="score" name="Readiness" stroke="#D3AD78" strokeWidth={3} fill="url(#readinessGradient)" activeDot={{ r: 6 }} animationDuration={1400} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-footnote"><span className="live-dot" /> Readiness data </div>
        </div>

        <div className="glass-panel readiness-panel">
          <div className="panel-title">Readiness snapshot</div>
          <div className="panel-subtitle">Current preview score</div>
          <div className="ring-area">
            <div className="health-ring" style={{ "--ring-angle": `${readiness * 3.6}deg` } as React.CSSProperties}>
              <div className="health-inner"><strong>{readiness}<span>%</span></strong><small>Readiness</small></div>
            </div>
          </div>
          <div className="readiness-legend">
            <div><span className="legend-dot gold-dot" /> Evidence identified <strong>{readiness}%</strong></div>
            <div><span className="legend-dot gray-dot" /> Needs review <strong>{needsReview}%</strong></div>
          </div>
          <button className="text-link" onClick={() => onNavigate("Compliance")}>View compliance details <ArrowUpRight size={14} /></button>
        </div>
      </section>

      <section className="bottom-grid">
        <div className="glass-panel findings-panel">
          <div className="panel-heading">
            <div>
              <div className="panel-title">Priority findings</div>
              <div className="panel-subtitle">Potential gaps identified for review</div>
            </div>
            <button className="text-link" onClick={() => onNavigate("Compliance")}>View all <ArrowUpRight size={14} /></button>
          </div>
          <div className="finding-list">
            {findings.slice(0, 4).map((item) => (
              <div className="finding-row" key={item.id}>
                <div className="finding-icon"><AlertTriangle size={16} /></div>
                <div className="finding-info"><strong>{item.title}</strong><span>{item.category}</span></div>
                <RiskBadge risk={item.risk} />
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel risk-panel">
          <div className="panel-title">Risk distribution</div>
          <div className="panel-subtitle">Across current findings</div>
          <RiskMeter label="High risk" count={highCount} total={findings.length} tone="high" />
          <RiskMeter label="Medium risk" count={mediumCount} total={findings.length} tone="medium" />
          <RiskMeter label="Low risk" count={lowCount} total={findings.length} tone="low" />
          <div className="risk-foot"><Activity size={15} /> Review findings before making compliance decisions.</div>
          <button className="text-link" onClick={() => onNavigate("Live Risk Map")}>Explore live risk map <ArrowUpRight size={14} /></button>
        </div>
      </section>

      <section className="bottom-grid feature-grid">
        <div className="glass-panel feature-panel">
          <div className="panel-heading">
            <div><div className="panel-title">Repeat issue intelligence</div><div className="panel-subtitle">Findings matched with previous audit records</div></div>
            <Repeat2 size={20} />
          </div>
          <div className="feature-number">{repeatCount}</div>
          <p>Potential recurring issues identified in the current preview.</p>
          <button className="text-link" onClick={() => onNavigate("Compliance")}>Review repeat findings <ArrowUpRight size={14} /></button>
        </div>

        <div className="glass-panel feature-panel">
          <div className="panel-heading">
            <div><div className="panel-title">Recently remembered</div><div className="panel-subtitle">Historical organizational context</div></div>
            <BrainCircuit size={20} />
          </div>
          {memories.slice(0, 2).map((memory) => (
            <div className="recent-memory" key={memory.title}>
              <strong>{memory.title}</strong>
              <span>{memory.date}</span>
            </div>
          ))}
          <button className="text-link" onClick={() => onNavigate("AI Memory")}>Explore memory <ArrowUpRight size={14} /></button>
        </div>
      </section>
    </>
  );
}

function RiskMeter({ label, count, total, tone }: {
  label: string; count: number; total: number; tone: string;
}) {
  const percent = total ? (count / total) * 100 : 0;
  return (
    <div className="risk-meter">
      <div className="meter-label"><span>{label}</span><strong>{count}</strong></div>
      <div className="progress-track"><div className={`progress-fill risk-${tone}`} style={{ width: `${percent}%` }} /></div>
    </div>
  );
}

/* ==========================================
   DOCUMENTS
========================================== */

function Documents({
  documents, fileInput, uploadResult, onUpload, onChooseFile, onAnalyze
}: {
  documents: Document[];
  fileInput: React.RefObject<HTMLInputElement | null>;
  uploadResult: Document | null;
  onUpload: (files: FileList | null) => void;
  onChooseFile: () => void;
  onAnalyze: () => void;
}) {
  return (
    <>
      <PageHeading
        eyebrow="DOCUMENT INTELLIGENCE"
        title="Document library"
        description="Upload policies, audit reports and supporting evidence."
        action={<button className="primary-button" onClick={onChooseFile}><Plus size={16} /> Upload document</button>}
      />

      <input ref={fileInput} type="file" multiple hidden accept=".pdf,.doc,.docx,.xls,.xlsx,.txt" onChange={(e) => onUpload(e.target.files)} />

      <button className="upload-zone glass-panel" onClick={onChooseFile}>
        <div className="upload-icon"><UploadCloud size={25} /></div>
        <strong>Upload your compliance documents</strong>
        <span>Choose files from your computer to add them to the document library.</span>
        <small>PDF, DOCX, XLSX and other document formats</small>
      </button>

      {uploadResult && (
        <div className="glass-panel analysis-result">
          <div className="panel-heading">
            <div><div className="panel-title">Document analysis preview</div><div className="panel-subtitle">{uploadResult.name}</div></div>
            <PreviewLabel />
          </div>
          {!uploadResult.findings ? (
            <>
                <button className="primary-button" onClick={onAnalyze}><Sparkles size={16} /> Preview analysis result</button>
            </>
          ) : (
            <>
              <div className="analysis-counts">
                <div><strong>{uploadResult.findings}</strong><span>Potential findings</span></div>
                <div><strong>{uploadResult.newCount}</strong><span>New findings</span></div>
                <div><strong>{uploadResult.repeatCount}</strong><span>Repeat matches</span></div>
              </div>
             </>
          )}
        </div>
      )}

      <div className="glass-panel table-panel">
        <div className="panel-heading">
          <div><div className="panel-title">Uploaded documents</div><div className="panel-subtitle">{documents.length} files in this library</div></div>
          <PreviewLabel />
        </div>
        <div className="document-list">
          {documents.map((doc, index) => (
            <div className="document-row" key={`${doc.name}-${index}`}>
              <div className="document-file-icon"><FileText size={19} /></div>
              <div className="document-info"><strong>{doc.name}</strong><span>{doc.type} · {doc.date}</span></div>
              <span className={`document-status ${doc.status.toLowerCase().replaceAll(" ", "-")}`}>{doc.status}</span>
              <button className="icon-button small-icon" aria-label={`Document ${doc.name}`}><Eye size={16} /></button>
            </div>
          ))}
        </div>
      </div>

     </>
  );
}

/* ==========================================
   COMPLIANCE
========================================== */

function Compliance({
  findings, filter, setFilter, search, setSearch, onResolve, selectedFix, setSelectedFix
}: {
  findings: Finding[];
  filter: string;
  setFilter: (value: string) => void;
  search: string;
  setSearch: (value: string) => void;
  onResolve: (id: number) => void;
  selectedFix: number | null;
  setSelectedFix: (id: number | null) => void;
}) {
  const rootCauses = [...new Set(findings.map((f) => f.rootCause))];

  return (
    <>
      <PageHeading eyebrow="CONTROL & RISK MONITORING" title="Compliance findings" description="Review evidence gaps, recurring issues and corrective actions." />

      <div className="compliance-summary">
        <div className="glass-panel mini-summary"><span>Potential findings</span><strong>{findings.length}</strong></div>
        <div className="glass-panel mini-summary"><span>Repeat issues</span><strong className="red-text">{findings.filter((f) => f.repeatStatus === "REPEAT").length}</strong></div>
        <div className="glass-panel mini-summary"><span>New issues</span><strong className="gold-text">{findings.filter((f) => f.repeatStatus === "NEW").length}</strong></div>
      </div>

      <div className="glass-panel table-panel">
        <div className="compliance-toolbar">
          <div className="filter-group">
            {["All", "High", "Medium", "Low"].map((item) => (
              <button key={item} className={`filter-chip ${filter === item ? "filter-active" : ""}`} onClick={() => setFilter(item)}>{item}</button>
            ))}
          </div>
          <div className="search-box"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search findings or root causes..." /></div>
        </div>

        <div className="finding-table">
          {findings.length === 0 ? (
            <div className="empty-state"><CheckCircle2 size={30} /><strong>No findings match this filter</strong><span>Try another risk level or search term.</span></div>
          ) : findings.map((item) => (
            <div className="compliance-row enhanced-compliance-row" key={item.id}>
              <div className="finding-icon"><AlertTriangle size={17} /></div>
              <div className="compliance-detail">
                <div className="finding-title-line">
                  <strong>{item.title}</strong>
                  <span className={`repeat-badge ${item.repeatStatus.toLowerCase()}`}>{item.repeatStatus === "REPEAT" ? <Repeat2 size={12} /> : <Sparkles size={12} />}{item.repeatStatus}</span>
                </div>
                <p>{item.description}</p>
                <span>{item.category} · Due {item.due}</span>
                <div className="finding-context">
                  <span><History size={13} /> First seen: {item.firstSeen}</span>
                  <span><GitBranch size={13} /> {item.rootCause}</span>
                  <span><FileText size={13} /> {item.evidence}</span>
                </div>
                <div className="finding-actions">
                  <button className="resolve-button" onClick={() => setSelectedFix(selectedFix === item.id ? null : item.id)}><Lightbulb size={13} /> Fix options</button>
                  <button className="resolve-button" onClick={() => onResolve(item.id)}><CheckCircle2 size={13} /> Mark reviewed</button>
                </div>
                {selectedFix === item.id && (
                  <div className="fix-option-panel">
                    <strong>Suggested corrective action</strong>
                    <p>{item.fix}</p>
                    <div className="fix-meta">
                      <span>Owner: {item.owner}</span>
                      <span className={item.workedBefore ? "worked-tag" : "new-fix-tag"}>{item.workedBefore ? "Worked previously" : "No previous outcome recorded"}</span>
                    </div>
                    <small>Evidence reference: {item.evidence}</small>
                  </div>
                )}
              </div>
              <div className="compliance-meta"><RiskBadge risk={item.risk} /><span className="status-text">{item.status}</span></div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-panel root-cause-panel">
        <div className="panel-heading">
          <div><div className="panel-title">Root causes</div><div className="panel-subtitle">Underlying themes associated with current findings</div></div>
          <GitBranch size={20} />
        </div>
        <div className="root-cause-list">
          {rootCauses.map((cause) => (
            <div className="root-cause-item" key={cause}>
              <div className="root-cause-icon"><GitBranch size={16} /></div>
              <div><strong>{cause}</strong><span>{findings.filter((f) => f.rootCause === cause).length} linked finding(s)</span></div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/* ==========================================
   AI MEMORY
========================================== */

function Memory({
  history,
  recurring,
  memoryEnabled,
}: {
  history: any[];
  recurring: { title: string; documents: number; document_ids: string }[];
  memoryEnabled: boolean;
}) {
  const [query, setQuery] = useState("");
  const [recallResults, setRecallResults] = useState<string[]>([]);
  const [recallError, setRecallError] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  async function runRecall() {
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    try {
      const res = await apiFetch(`/memory/recall?query=${encodeURIComponent(q)}`);
      // Remove duplicate memories, since the same finding can be stored once per upload
      const list: string[] = Array.isArray(res.memories) ? res.memories : [];
      setRecallResults(Array.from(new Set(list)));
      setRecallError(res.memory_error ?? null);
    } catch (e) {
      setRecallResults([]);
      setRecallError("Search failed. Check that the backend is running.");
    } finally {
      setSearching(false);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="PERSISTENT ORGANIZATIONAL CONTEXT"
        title="AI Memory"
        description="Explore historical findings, decisions and corrective-action context."
        action={
          <span className="live-label">
            <span className="live-dot" /> MEMORY {memoryEnabled ? "ENABLED" : "DISABLED"}
          </span>
        }
      />

      <div className="memory-hero glass-panel">
        <div className="memory-hero-content">
          <div className="memory-icon"><BrainCircuit size={27} /></div>
          <div className="eyebrow">ORGANIZATIONAL MEMORY</div>
          <h2>Learn from every audit.</h2>
          <p>Connect past findings with current reviews to recognize recurring issues and preserve institutional knowledge.</p>
        </div>
        <div className="memory-orbit">
          <div className="orbit-circle orbit-a" /><div className="orbit-circle orbit-b" />
          <div className="orbit-center"><BrainCircuit size={30} /></div>
          <span className="orbit-dot dot-a" /><span className="orbit-dot dot-b" /><span className="orbit-dot dot-c" />
        </div>
      </div>

      <section className="memory-metrics">
        <div className="glass-panel mini-summary"><span>Retained documents</span><strong>{history.length}</strong></div>
        <div className="glass-panel mini-summary"><span>Recurring findings</span><strong>{String(recurring.length).padStart(2, "0")}</strong></div>
        <div className="glass-panel mini-summary"><span>Recall mode</span><strong>{memoryEnabled ? "ON" : "OFF"}</strong></div>
      </section>

      <div className="section-heading">
        <div><h2>Search memory</h2><p>Ask what the AI remembers about a topic</p></div>
      </div>

      <div className="glass-panel" style={{ padding: 16, display: "flex", gap: 8 }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") runRecall(); }}
          placeholder="e.g. mobile, fire exit, login"
          style={{ flex: 1 }}
        />
        <button onClick={runRecall} disabled={searching}>
          {searching ? "Searching..." : "Search"}
        </button>
      </div>

      {recallError && <p style={{ marginTop: 12 }}>Memory error: {recallError}</p>}

      <div className="memory-list">
        {recallResults.map((m, i) => (
          <div className="glass-panel memory-row" key={i}>
            <div className="timeline-marker"><BrainCircuit size={17} /></div>
            <div className="memory-row-content"><p>{m}</p></div>
          </div>
        ))}
      </div>


      <div className="section-heading">
        <div><h2>Recurring findings</h2><p>Issues that appear in more than one document</p></div>
      </div>

      <div className="memory-list">
        {recurring.length === 0 ? (
          <div className="glass-panel memory-row">
            <div className="memory-row-content"><p>No recurring findings yet.</p></div>
          </div>
        ) : recurring.map((item) => (
          <div className="glass-panel memory-row" key={item.title}>
            <div className="timeline-marker"><Repeat2 size={17} /></div>
            <div className="memory-row-content">
              <div className="memory-row-top">
                <strong>{item.title}</strong>
                <span>{item.documents} documents</span>
              </div>
              <span className="memory-tag">Repeat issue</span>
            </div>
          </div>
        ))}
      </div>

      <div className="section-heading">
        <div><h2>Document history</h2><p>Uploaded documents, newest first</p></div>
      </div>

      <div className="memory-list">
        {history.length === 0 ? (
          <div className="glass-panel memory-row">
            <div className="memory-row-content"><p>No documents uploaded yet.</p></div>
          </div>
        ) : history.map((doc) => (
          <div className="glass-panel memory-row" key={doc.id}>
            <div className="timeline-marker"><FileText size={17} /></div>
            <div className="memory-row-content">
              <div className="memory-row-top">
                <strong>{doc.filename}</strong>
                <span>{formatDate(doc.uploaded_at)}</span>
              </div>
              <p>{doc.doc_type} · {doc.status}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}


/* ==========================================
   AI ASSISTANT
========================================== */

function Assistant({
  messages, question, setQuestion, onSend, mode, setMode,
  memoryEnabled, setMemoryEnabled, whatIfResult, onWhatIf, whatIfLoading, sending
}: {
  messages: { role: string; text: string }[];
  question: string;
  setQuestion: (value: string) => void;
  onSend: () => void;
  mode: "Ask" | "What-If";
  setMode: (value: "Ask" | "What-If") => void;
  memoryEnabled: boolean;
  setMemoryEnabled: (value: boolean) => void;
  whatIfResult: string | null;
  onWhatIf: () => void;
  whatIfLoading: boolean;
  sending: boolean;

}) {
  return (
    <>
      <PageHeading eyebrow="EVIDENCE-LINKED INTELLIGENCE" title="AI Assistant" description="Investigate audit evidence, recurring issues and potential compliance scenarios." />

      <div className="assistant-layout">
        <div className="glass-panel assistant-main">
          <div className="assistant-header">
            <div className="assistant-avatar"><Bot size={21} /></div>
            <div><strong>ComplyAI Assistant</strong><span><span className="live-dot" /> Ready for your request</span></div>
          </div>

          <div className="assistant-controls">
            <div className="mode-switch">
              <button className={mode === "Ask" ? "mode-active" : ""} onClick={() => setMode("Ask")}>Ask assistant</button>
              <button className={mode === "What-If" ? "mode-active" : ""} onClick={() => setMode("What-If")}>What-If analysis</button>
            </div>
            <button className={`memory-toggle ${memoryEnabled ? "memory-on" : ""}`} onClick={() => setMemoryEnabled(!memoryEnabled)}>
              <BrainCircuit size={15} /> Memory {memoryEnabled ? "ON" : "OFF"}
              {memoryEnabled ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
            </button>
          </div>

          {mode === "Ask" ? (
            <>
              <div className="chat-messages">
                {messages.map((message, index) => (
                  <div className={`chat-line ${message.role === "user" ? "chat-line-user" : ""}`} key={index}>
                    {message.role === "assistant" && <div className="chat-avatar"><Sparkles size={15} /></div>}
                    <div className={`chat-bubble ${message.role === "user" ? "chat-user" : "chat-ai"}`}><MessageText text={message.text} /></div>
                  </div>
                ))}
                {sending && <div className="chat-line"><div className="chat-bubble chat-ai">Thinking...</div></div>}

              </div>
              <div className="chat-composer">
                <input value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") onSend(); }} placeholder="Ask about findings, evidence or audit history..." />
                <button className="send-button" onClick={onSend} aria-label="Send message"><Send size={17} /></button>
              </div>
            </>
          ) : (
            <div className="whatif-area">
              <div className="whatif-intro">
                <div className="whatif-icon"><Lightbulb size={22} /></div>
                <div><strong>Explore a compliance scenario</strong><p>Describe a proposed change or situation. The connected agent can assess likely issues using available evidence and historical records.</p></div>
              </div>
              <textarea value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Example: What could happen if quarterly access reviews are delayed?" rows={4} />
              <button className="primary-button" onClick={onWhatIf}><Sparkles size={16} /> Analyze scenario</button>

              {whatIfLoading && <p>Analyzing scenario...</p>}
              {whatIfResult && (
                <div className="whatif-results">
                  <div className="panel-heading"><div className="panel-title">Scenario assessment</div></div>
                  <div className="whatif-result-card"><MessageText text={whatIfResult} /></div>
                </div>
              )}

            </div>
          )}

          <div className="chat-disclaimer">AI answers use your uploaded documents and memory. Verify before acting.</div>
        </div>

        <div className="glass-panel assistant-side">
          <div className="panel-title">Try asking</div>
          <p className="panel-subtitle">Example prompts for your AI assistant</p>
          {[
            "Summarize the potential high-risk findings.",
            "What evidence is missing for access control?",
            "Which corrective actions are overdue?",
            "Compare current findings with previous audits."
          ].map((prompt) => (
            <button className="prompt-button" key={prompt} onClick={() => { setQuestion(prompt); setMode("Ask"); }}>{prompt}<ArrowUpRight size={14} /></button>
          ))}
          <div className="assistant-memory-note"><BrainCircuit size={16} /><span>Memory is {memoryEnabled ? "enabled" : "disabled"} for the planned assistant request.</span></div>
        </div>
      </div>
    </>
  );
}

/* ==========================================
   REPORTS
========================================== */

function Reports({
  reportReady, onGenerate, findings, repeatCount, memories
}: {
  reportReady: boolean;
  onGenerate: () => void;
  findings: Finding[];
  repeatCount: number;
  memories: typeof initialMemories;
}) {
 
  const [downloadHistory, setDownloadHistory] = useState<
    { id: number; name: string; reportName: string; date: string; time: string; rows: Finding[] }[]
  >([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  function handleDownload() {
    downloadFindingsCsv(findings);
    const now = new Date();
    const entry = {
      id: Date.now(),
      name: `compliance-findings-${now.toISOString().slice(0, 10)}.csv`,
      reportName: "Compliance Findings",
      date: now.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
      time: now.toLocaleTimeString(),
      rows: [...findings], // snapshot, so later changes don't affect it
    };
    setDownloadHistory((prev) => [entry, ...prev]);
    
  }

  

  return (
    <>
      <PageHeading eyebrow="AUDIT DOCUMENTATION" title="Reports center" description="Prepare structured summaries of findings, recurring issues and corrective actions." />

      <div className="reports-grid">
        <div className="glass-panel report-builder">
          <div className="report-icon"><FileBarChart size={24} /></div>
          <div className="panel-title">Compliance audit report</div>
          <p className="panel-subtitle">Prepare a structured report with findings, risk levels, root causes and evidence references.</p>
          <div className="report-includes">
            {[
              "Readiness overview",
              "Potential gap summary",
              "Risk distribution",
              "New and repeat issues",
              "Root cause associations",
              "Suggested corrective actions",
              "Evidence references and memory context"
            ].map((item) => (
              <div key={item}><CheckCircle2 size={16} /> {item}</div>
            ))}
          </div>
            <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
              <button className="primary-button" onClick={onGenerate}>
                <Sparkles size={16} /> Generate report preview
              </button>
              <button
                type="button"
                className="primary-button"
                onClick={handleDownload}
                disabled={findings.length === 0}
              >
                <FileText size={16} /> Download CSV
              </button>
           </div>
          {reportReady && <div className="success-message"><CheckCircle2 size={16} /> Report preview prepared.</div>}


          
        </div>

        <div className="glass-panel report-side">
          <div className="panel-title">Downloaded reports</div>

          {downloadHistory.length === 0 ? (
            <div className="empty-state">
              <FileText size={30} />
              <strong>No downloads yet</strong>
              <p>Click Download CSV to save a report. It will appear here.</p>
            </div>
          ) : (
          <div className="report-finding-list">
            {downloadHistory.map((entry) => (
              <div
                key={entry.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <strong>{entry.reportName} report downloaded</strong>
                <span>{entry.date}</span>
              </div>
            ))}
          </div>
          )}
        </div>


      </div>

      {reportReady && (
        <div className="glass-panel report-preview">
          <div className="panel-heading">
            <div><div className="panel-title">Report contents preview</div></div>
            <PreviewLabel />
          </div>
          <div className="analysis-counts">
            <div><strong>{findings.length}</strong><span>Findings</span></div>
            <div><strong>{repeatCount}</strong><span>Repeat issues</span></div>
            <div><strong>{memories.length}</strong><span>Memory entries</span></div>
          </div>
          <div className="report-finding-list">
            {findings.map((item) => (
              <div key={item.id}><strong>{item.title}</strong><span>{item.repeatStatus} · {item.risk} risk · {item.evidence}</span></div>
            ))}
          </div>
        </div>
      )}

    </>
  );
}

/* ==========================================
   APPLICATION ENTRY
========================================== */

export default function App() {
  const [screen, setScreen] = useState<"landing" | "dashboard" | "login">("landing");

  if (screen === "landing") {
    return <LandingPage onGetStarted={() => setScreen("login")} onSignIn={() => setScreen("login")} />;
  }

  if (screen === "login") {
    return <AuthPage onBack={() => setScreen("landing")} onSuccess={() => setScreen("dashboard")} />;
  }

  return <Dashboard />;
}
