
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  FileSearch,
  BrainCircuit,
  Activity,
  FileCheck2,
  CheckCircle2,
  Menu,
  X,
  ScanSearch,
  Layers3,
  LockKeyhole,
  Network,
  FileCheck,
  Repeat2,
  GitBranch,
  Lightbulb,
  FileBarChart,
} from "lucide-react";

interface LandingPageProps {
  onGetStarted: () => void;
  onSignIn: () => void;
}

const features = [
  {
    icon: FileSearch,
    number: "01",
    title: "Document intelligence",
    description:
      "Bring policies, audit reports and supporting evidence into one organized workspace for structured review.",
  },
  {
    icon: Repeat2,
    number: "02",
    title: "Repeat issue detection",
    description:
      "Compare current findings with historical audit records to identify recurring compliance gaps.",
  },
  {
    icon: GitBranch,
    number: "03",
    title: "Root cause analysis",
    description:
      "Explore underlying patterns behind potential findings and understand where corrective attention may be needed.",
  },
  {
    icon: BrainCircuit,
    number: "04",
    title: "Organizational AI memory",
    description:
      "Preserve previous findings, audit decisions and corrective-action context across review cycles.",
  },
  {
    icon: Lightbulb,
    number: "05",
    title: "What-If risk analysis",
    description:
      "Explore hypothetical compliance scenarios and review potential risks, warnings and suggested responses.",
  },
  {
    icon: FileBarChart,
    number: "06",
    title: "Corrective actions & reporting",
    description:
      "Review suggested fixes, responsible owners, evidence references and structured audit report previews.",
  },
];

const steps = [
  {
    number: "01",
    title: "Upload your documents",
    description:
      "Bring policies, audit reports and supporting evidence into your compliance workspace.",
    icon: Layers3,
  },
  {
    number: "02",
    title: "Identify potential gaps",
    description:
      "Review findings, risk levels, repeat issues and possible root causes.",
    icon: ScanSearch,
  },
  {
    number: "03",
    title: "Learn from audit history",
    description:
      "Use organizational memory and historical context to explore recurring issues and scenarios.",
    icon: BrainCircuit,
  },
  {
    number: "04",
    title: "Plan corrective action",
    description:
      "Review suggested improvements, responsible owners and structured report previews.",
    icon: FileCheck2,
  },
];

const reveal = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: "easeOut" as const },
  },
};

function ComplianceGlobe() {
  const nodes = [
    { x: 50, y: 8, icon: ShieldCheck, delay: 0 },
    { x: 87, y: 31, icon: FileCheck, delay: 0.5 },
    { x: 80, y: 76, icon: LockKeyhole, delay: 1 },
    { x: 17, y: 76, icon: Network, delay: 1.5 },
    { x: 13, y: 31, icon: FileSearch, delay: 2 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 35, scale: 0.92 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 1.2, delay: 0.2 }}
      className="relative mx-auto hidden h-[510px] w-full max-w-[590px] items-center justify-center lg:flex"
    >
      <div className="absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#c69b5e]/[0.10] blur-[90px]" />

      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
        className="absolute h-[420px] w-[420px] rounded-full border border-[#d0ad78]/20"
      />

      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
        className="absolute h-[350px] w-[470px] rounded-[50%] border border-[#d0ad78]/30"
      />

      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 55, repeat: Infinity, ease: "linear" }}
        className="absolute h-[300px] w-[450px] rounded-[50%] border border-[#d0ad78]/15"
      />

      <motion.div
        animate={{ y: [0, -13, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="relative z-10 flex h-[270px] w-[270px] items-center justify-center rounded-full border border-[#e4c28e]/40 bg-[radial-gradient(circle_at_35%_25%,rgba(235,198,143,0.24),rgba(100,74,44,0.10)_42%,rgba(13,11,9,0.85)_75%)] shadow-[inset_-20px_-20px_60px_rgba(0,0,0,0.6),inset_10px_10px_40px_rgba(231,192,131,0.12),0_0_70px_rgba(197,151,88,0.14)] backdrop-blur-xl"
      >
        <div className="absolute inset-[12px] overflow-hidden rounded-full">
          <div className="absolute inset-0 rounded-full border border-[#e2c18e]/25" />
          <div className="absolute inset-y-0 left-[25%] w-1/2 rounded-[50%] border-x border-[#e2c18e]/20" />
          <div className="absolute inset-y-0 left-[10%] w-4/5 rounded-[50%] border-x border-[#e2c18e]/15" />
          <div className="absolute inset-x-0 top-[25%] h-1/2 rounded-[50%] border-y border-[#e2c18e]/20" />
          <div className="absolute inset-x-0 top-[10%] h-4/5 rounded-[50%] border-y border-[#e2c18e]/15" />

          <motion.div
            animate={{ x: ["-10%", "10%", "-10%"] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            className="absolute left-[18%] top-[22%] h-[2px] w-[64%] bg-gradient-to-r from-transparent via-[#e8c38c]/60 to-transparent blur-[1px]"
          />

          <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_30%,rgba(230,194,139,0.12),transparent_55%)]" />
        </div>

        <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full border border-[#e2bd83]/30 bg-[#1b1711]/55 shadow-[0_0_45px_rgba(213,171,108,0.15)] backdrop-blur-xl">
          <ShieldCheck
            size={49}
            strokeWidth={1}
            className="text-[#e0bd88] drop-shadow-[0_0_12px_rgba(220,179,117,0.45)]"
          />
        </div>

        <div className="pointer-events-none absolute left-[35px] top-[28px] h-20 w-28 rotate-[-35deg] rounded-full bg-white/[0.06] blur-2xl" />
      </motion.div>

      {nodes.map((node, index) => {
        const Icon = node.icon;

        return (
          <motion.div
            key={index}
            animate={{ y: [0, -9, 0], opacity: [0.7, 1, 0.7] }}
            transition={{
              duration: 4 + index,
              delay: node.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
            className="absolute z-20 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border border-[#d0ad78]/40 bg-[#17130f]/90 text-[#dfbd89] shadow-[0_0_25px_rgba(198,161,109,0.12)] backdrop-blur-xl"
          >
            <Icon size={19} strokeWidth={1.3} />
          </motion.div>
        );
      })}

      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
        className="absolute h-[470px] w-[470px] rounded-full"
      >
        <div className="absolute left-1/2 top-0 h-2 w-2 rounded-full bg-[#f0d09a] shadow-[0_0_18px_5px_rgba(224,181,113,0.55)]" />
      </motion.div>

      <div className="absolute bottom-0 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap">
        <span className="h-px w-8 bg-[#d0ad78]/50" />
        <p className="font-sans text-[9px] uppercase tracking-[0.35em] text-[#d0ad78]/75">
          Intelligent compliance ecosystem
        </p>
        <span className="h-px w-8 bg-[#d0ad78]/50" />
      </div>
    </motion.div>
  );
}

export default function LandingPage({
  onGetStarted,
  onSignIn,
}: LandingPageProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#100e0b] text-[#f4eee4] selection:bg-[#c6a16d]/30">
      {/* BACKGROUND */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-55"
          style={{ backgroundImage: "url('/complyai-bg.png')" }}
        />
        <div className="absolute inset-0 bg-[#100e0b]/45" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#100e0b]/85 via-[#100e0b]/45 to-[#100e0b]/25" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#100e0b]/40 via-transparent to-[#100e0b]" />
        <div className="absolute inset-0 backdrop-blur-[1px]" />
      </div>

      {/* NAVIGATION */}
      <nav className="relative z-40 mx-auto flex max-w-[1440px] items-center justify-between border-b border-white/[0.09] px-6 py-6 lg:px-16">
        <a href="#home" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#c6a16d]/40 text-[#d8b47e] transition duration-500 group-hover:bg-[#c6a16d]/10">
            <ShieldCheck size={21} strokeWidth={1.4} />
          </div>
          <div>
            <div className="font-sans text-xl font-semibold tracking-tight">
              Comply<span className="text-[#d0ad78]">AI</span>
            </div>
            <p className="mt-0.5 text-[9px] uppercase tracking-[0.25em] text-[#c5b49d]/70">
              Intelligent compliance
            </p>
          </div>
        </a>

        <div className="hidden items-center gap-10 font-sans text-[12px] tracking-wide text-[#e0d5c7]/75 md:flex">
          <a href="#features" className="transition hover:text-[#d9b77f]">Capabilities</a>
          <a href="#workflow" className="transition hover:text-[#d9b77f]">How it works</a>
          <a href="#contact" className="transition hover:text-[#d9b77f]">Get started</a>
        </div>

        <div className="hidden items-center gap-5 md:flex">
          <button onClick={onSignIn} className="font-sans text-[12px] text-[#e0d5c7]/80 transition hover:text-[#d9b77f]">
            Sign in
          </button>
          <button onClick={onGetStarted} className="group flex items-center gap-3 rounded-xl border border-[#d0ad78]/50 bg-[#c6a16d]/10 px-5 py-3 font-sans text-[11px] tracking-wide text-[#f1dfc3] backdrop-blur-xl transition duration-300 hover:bg-[#c6a16d]/20">
            Enter workspace
            <ArrowUpRight size={15} className="transition group-hover:translate-x-1 group-hover:-translate-y-1" />
          </button>
        </div>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-xl border border-white/10 p-2.5 text-[#e8ddce] md:hidden"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        {menuOpen && (
          <div className="absolute left-4 right-4 top-20 rounded-2xl border border-[#c6a16d]/20 bg-[#17130f]/95 p-6 shadow-2xl backdrop-blur-2xl md:hidden">
            <div className="flex flex-col gap-5 font-sans text-sm text-[#ded2c2]">
              <a href="#features" onClick={closeMenu}>Capabilities</a>
              <a href="#workflow" onClick={closeMenu}>How it works</a>
              <a href="#contact" onClick={closeMenu}>Get started</a>
              <button onClick={() => { closeMenu(); onSignIn(); }} className="text-left">Sign in</button>
              <button onClick={() => { closeMenu(); onGetStarted(); }} className="rounded-xl bg-[#c6a16d] px-4 py-3 text-left font-semibold text-[#1a130c]">
                Enter workspace
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* HERO */}
      <section
        id="home"
        className="relative z-10 mx-auto grid min-h-[680px] max-w-[1440px] items-center gap-8 px-6 py-16 lg:grid-cols-[1fr_0.95fr] lg:px-16 lg:py-20"
      >
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: "easeOut" }}
          className="relative z-10 max-w-[720px]"
        >
          <div className="mb-8 flex items-center gap-4 font-sans text-[10px] uppercase tracking-[0.32em] text-[#d7b77f]">
            <span className="h-px w-10 bg-[#d7b77f]" />
            <Sparkles size={13} />
            AI-powered IT compliance intelligence
          </div>

          <h1 className="font-serif text-[clamp(3.2rem,5.2vw,5.3rem)] font-normal leading-[0.99] tracking-[-0.035em] text-[#f3ebdf]">
            Clarity in
            <br />
            every layer of
            <br />
            <span className="italic text-[#d5b17a]">compliance.</span>
          </h1>

          <p className="mt-8 max-w-[510px] font-sans text-[14px] leading-8 text-[#e0d5c7]/75">
            Transform IT compliance reviews with intelligent document analysis,
            repeat issue detection and historical audit context. Explore potential
            risks, understand underlying gaps and organize corrective actions
            through one connected compliance intelligence platform.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-5">
            <button onClick={onGetStarted} className="group flex items-center gap-4 rounded-xl bg-gradient-to-r from-[#dfbd89] to-[#b58b58] px-7 py-4 font-sans text-[12px] font-semibold text-[#1b140c] shadow-[0_10px_35px_rgba(183,140,86,0.18)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_15px_40px_rgba(183,140,86,0.3)]">
              Explore ComplyAI
              <ArrowRight size={16} className="transition group-hover:translate-x-1" />
            </button>
            <a href="#workflow" className="group flex items-center gap-3 rounded-xl border border-white/20 bg-white/[0.04] px-6 py-4 font-sans text-[12px] text-[#eee3d4] backdrop-blur-xl transition hover:border-[#c6a16d]/60 hover:bg-white/[0.08]">
              Discover the workflow
              <ArrowUpRight size={15} className="transition group-hover:translate-x-1 group-hover:-translate-y-1" />
            </a>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-4 border-t border-white/15 pt-6 font-sans text-[10px] tracking-wide text-[#e0d5c7]/75">
            {[
              "Repeat issue intelligence",
              "Historical audit memory",
              "Risk-focused insights",
            ].map((item) => (
              <span key={item} className="flex items-center gap-2.5">
                <CheckCircle2 size={13} className="text-[#d0ad78]" />
                {item}
              </span>
            ))}
          </div>
        </motion.div>

        <ComplianceGlobe />

        <div className="pointer-events-none absolute bottom-8 right-16 hidden items-center gap-4 font-sans text-[9px] uppercase tracking-[0.3em] text-[#e5d3b8]/55 lg:flex">
          <span className="h-px w-12 bg-[#d0ad78]/50" />
          Intelligent compliance
        </div>
      </section>

      {/* DIVIDER */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-6 lg:px-16">
        <div className="h-px bg-gradient-to-r from-transparent via-[#c6a16d]/40 to-transparent" />
      </div>

      {/* FEATURES */}
      <section id="features" className="relative z-10 mx-auto max-w-[1440px] px-6 py-28 lg:px-16 lg:py-36">
        <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }} className="mb-20 grid gap-8 md:grid-cols-[1fr_0.7fr] md:items-end">
          <div>
            <div className="mb-6 flex items-center gap-3 font-sans text-[10px] font-semibold uppercase tracking-[0.3em] text-[#d0ad78]">
              <span className="h-px w-9 bg-[#d0ad78]" />
              The platform
            </div>
            <h2 className="font-serif text-5xl font-normal leading-[1.05] tracking-tight text-[#f0e7da] sm:text-7xl">
              A more connected
              <br />
              view of <span className="italic text-[#d0ad78]">compliance.</span>
            </h2>
          </div>
          <p className="max-w-md font-sans text-[13px] leading-8 text-[#c8bbab]/75">
            More than document management. ComplyAI connects audit findings,
            historical knowledge, risk exploration and corrective actions
            to create a more informed compliance review experience.
          </p>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.number}
                variants={reveal}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -7 }}
                className="group relative rounded-2xl border border-white/[0.10] bg-white/[0.025] px-6 py-10 shadow-[0_15px_45px_rgba(0,0,0,0.12)] backdrop-blur-xl transition-all duration-500 hover:border-[#d0ad78]/35 hover:bg-white/[0.06] hover:shadow-[0_20px_55px_rgba(0,0,0,0.25)]"
              >
                <div className="mb-12 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#d0ad78]/20 bg-[#d0ad78]/[0.07] text-[#d0ad78] transition duration-500 group-hover:scale-110 group-hover:bg-[#d0ad78]/15">
                    <Icon size={22} strokeWidth={1.3} />
                  </div>
                  <span className="font-sans text-[10px] tracking-[0.2em] text-[#d0ad78]/60">
                    {feature.number}
                  </span>
                </div>

                <h3 className="font-serif text-2xl font-medium text-[#f0e7da]">
                  {feature.title}
                </h3>
                <p className="mt-4 font-sans text-[12px] leading-7 text-[#c8bbab]/65">
                  {feature.description}
                </p>
                <div className="mt-8 h-px w-10 bg-[#d0ad78]/50 transition-all duration-500 group-hover:w-full" />
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* WORKFLOW */}
      <section id="workflow" className="relative z-10 border-y border-white/[0.08] bg-[#17130f]/55 py-28 backdrop-blur-xl lg:py-36">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-16">
          <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }} className="mb-20 max-w-3xl">
            <div className="mb-6 flex items-center gap-3 font-sans text-[10px] font-semibold uppercase tracking-[0.3em] text-[#d0ad78]">
              <span className="h-px w-9 bg-[#d0ad78]" />
              The workflow
            </div>
            <h2 className="font-serif text-5xl font-normal leading-[1.05] tracking-tight text-[#f0e7da] sm:text-7xl">
              From information
              <br />
              to <span className="italic text-[#d0ad78]">insight.</span>
            </h2>
            <p className="mt-6 max-w-xl font-sans text-[13px] leading-8 text-[#c8bbab]/70">
              From collecting compliance evidence to identifying recurring
              issues, learning from audit history and planning corrective
              actions — bring the review process together.
            </p>
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.number}
                  variants={reveal}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: index * 0.12 }}
                  whileHover={{ y: -6 }}
                  className="group rounded-2xl border border-white/[0.10] bg-white/[0.025] px-7 py-10 shadow-[0_15px_45px_rgba(0,0,0,0.12)] backdrop-blur-xl transition-all duration-500 hover:border-[#d0ad78]/35 hover:bg-white/[0.06]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-6xl text-[#d0ad78]/35">{step.number}</span>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#d0ad78]/20 bg-[#d0ad78]/[0.07] text-[#d0ad78] transition duration-500 group-hover:scale-110">
                      <Icon size={22} strokeWidth={1.3} />
                    </div>
                  </div>
                  <h3 className="mt-12 font-serif text-2xl text-[#f0e7da]">{step.title}</h3>
                  <p className="mt-4 font-sans text-[12px] leading-7 text-[#c8bbab]/65">{step.description}</p>
                  <div className="mt-8 h-px w-10 bg-[#d0ad78]/50 transition-all duration-500 group-hover:w-full" />
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section id="contact" className="relative z-10 mx-auto max-w-[1440px] px-6 py-28 lg:px-16 lg:py-36">
        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          className="relative overflow-hidden rounded-[2rem] border border-[#c6a16d]/30 bg-[#17130f]/65 px-7 py-20 text-center shadow-[0_30px_100px_rgba(0,0,0,0.3)] backdrop-blur-2xl sm:px-16"
        >
          <div className="pointer-events-none absolute inset-0 rounded-[2rem] bg-gradient-to-br from-[#c6a16d]/[0.10] via-transparent to-transparent" />
          <div className="relative mx-auto max-w-3xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d2b17f]/40 bg-[#c6a16d]/10 text-[#d9b77f]">
              <ShieldCheck size={25} strokeWidth={1.3} />
            </div>
            <h2 className="mt-9 font-serif text-5xl font-normal leading-[1.05] tracking-tight text-[#f0e7da] sm:text-7xl">
              Bring clarity to your
              <br />
              <span className="italic text-[#d0ad78]">compliance workflow.</span>
            </h2>
            <p className="mx-auto mt-7 max-w-xl font-sans text-[13px] leading-8 text-[#c8bbab]/70">
              Discover a more intelligent approach to IT compliance.
              Connect documents, recognize recurring issues, explore risks
              and turn audit insights into actionable improvements.
            </p>
            <button onClick={onGetStarted} className="group mt-10 inline-flex items-center gap-4 rounded-xl bg-gradient-to-r from-[#dfbd89] to-[#b58b58] px-8 py-4 font-sans text-[12px] font-semibold text-[#1b140c] transition duration-300 hover:-translate-y-1">
              Enter ComplyAI
              <ArrowRight size={16} className="transition group-hover:translate-x-1" />
            </button>
          </div>
        </motion.div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-white/[0.10] bg-[#100e0b]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-5 px-6 py-8 sm:flex-row lg:px-16">
          <div className="flex items-center gap-3">
            <ShieldCheck size={19} className="text-[#c6a16d]" />
            <span className="font-sans text-sm font-semibold tracking-tight text-[#eee3d4]">
              Comply<span className="text-[#c6a16d]">AI</span>
            </span>
          </div>
          <p className="font-sans text-center text-[11px] text-[#b9ad9d]/50">
            Intelligent compliance. Informed decisions.
          </p>
          <p className="font-sans text-[10px] text-[#b9ad9d]/40">
            © 2026 ComplyAI. Demo environment.
          </p>
        </div>
      </footer>
    </main>
  );
}
