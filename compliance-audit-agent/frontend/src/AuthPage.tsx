
import { useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { apiFetch, setToken } from "./api";
import {
  ShieldCheck,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  UserRound,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

type AuthMode = "signin" | "signup" | "forgot";

interface AuthPageProps {
  onBack: () => void;
  onSuccess: () => void;
}

export default function AuthPage({ onBack, onSuccess }: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const resetMessages = () => {
    setError("");
    setSuccess("");
  };

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    resetMessages();
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    resetMessages();

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (mode === "forgot") {
      setSuccess("Password reset will be available once email services are connected.");
      return;
    }

    try {
      if (mode === "signup") {
        if (!name.trim()) { setError("Please enter your full name."); return; }
        if (password.length < 8) { setError("Your password must contain at least 8 characters."); return; }
        if (password !== confirmPassword) { setError("Your passwords do not match."); return; }

        const res = await apiFetch("/auth/signup", {
          method: "POST",
          body: JSON.stringify({ company: name, email, password }),
        });
        setToken(res.token);
        setSuccess("Account created.");
        window.setTimeout(onSuccess, 500);
        return;
      }

      if (!password) { setError("Please enter your password."); return; }

      const res = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setToken(res.token);
      setSuccess("Signed in.");
      window.setTimeout(onSuccess, 500);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  };

  const inputClass =
    "w-full bg-transparent text-sm text-[#f5eee3] placeholder:text-[#e7d7c0]/30 outline-none";

  const fieldClass =
    "flex items-center gap-3 rounded-xl border border-[#d4b58a]/15 bg-white/[0.035] px-4 py-3.5 transition duration-300 focus-within:border-[#d4b58a]/60 focus-within:bg-white/[0.055] focus-within:shadow-[0_0_24px_rgba(212,181,138,0.09)]";

  const labelClass =
    "mb-2 block text-[11px] font-medium uppercase tracking-[0.16em] text-[#e8d8c2]/65";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#100e0c] text-[#f5eee3]">

      {/* Cinematic city background */}
      <div
        className="pointer-events-none fixed inset-0 scale-[1.03] bg-cover bg-center opacity-40 blur-[2px]"
        style={{ backgroundImage: "url('/complyai-bg.png')" }}
      />

      {/* Background overlays */}
      <div className="pointer-events-none fixed inset-0 bg-[#100e0c]/65" />
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-br from-[#17130f]/70 via-[#100e0c]/30 to-[#090807]/85" />
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-t from-[#0b0908]/80 via-transparent to-[#100e0c]/25" />

      {/* Ambient golden light */}
      <motion.div
        animate={{
          x: [0, 35, 0],
          y: [0, -25, 0],
          scale: [1, 1.15, 1],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none fixed -left-48 top-1/4 h-[480px] w-[480px] rounded-full bg-[#b98a52]/15 blur-[150px]"
      />

      <motion.div
        animate={{
          x: [0, -30, 0],
          y: [0, 30, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none fixed -right-48 bottom-0 h-[520px] w-[520px] rounded-full bg-[#d1a66f]/10 blur-[160px]"
      />

      {/* Subtle atmospheric particles */}
      <motion.div
        animate={{ opacity: [0.25, 0.8, 0.25] }}
        transition={{ duration: 5, repeat: Infinity }}
        className="pointer-events-none fixed left-[17%] top-[23%] h-1 w-1 rounded-full bg-[#e6c99f] shadow-[0_0_14px_4px_rgba(230,201,159,0.35)]"
      />
      <motion.div
        animate={{ opacity: [0.2, 0.7, 0.2] }}
        transition={{ duration: 6, repeat: Infinity, delay: 1 }}
        className="pointer-events-none fixed right-[19%] top-[31%] h-1.5 w-1.5 rounded-full bg-[#d8b27e] shadow-[0_0_15px_4px_rgba(216,178,126,0.3)]"
      />
      <motion.div
        animate={{ opacity: [0.2, 0.65, 0.2] }}
        transition={{ duration: 7, repeat: Infinity, delay: 2 }}
        className="pointer-events-none fixed bottom-[18%] left-[42%] h-1 w-1 rounded-full bg-[#e6c99f] shadow-[0_0_14px_4px_rgba(230,201,159,0.3)]"
      />

      <div className="relative z-10 flex min-h-screen flex-col">

        {/* Header */}
        <header className="flex items-center justify-between border-b border-white/[0.07] px-6 py-5 sm:px-12 lg:px-16">
          <button
            onClick={onBack}
            className="group flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4b58a]/30 bg-[#d4b58a]/[0.08] text-[#dfc39c] shadow-[0_0_22px_rgba(212,181,138,0.08)] transition group-hover:border-[#d4b58a]/60 group-hover:bg-[#d4b58a]/15">
              <ShieldCheck size={21} strokeWidth={1.5} />
            </div>
            <span className="text-lg font-semibold tracking-tight text-[#f5eee3]">
              Comply<span className="text-[#d6b27f]">AI</span>
            </span>
          </button>

          <button
            onClick={onBack}
            className="group flex items-center gap-2 text-xs tracking-wide text-[#e8d8c2]/55 transition hover:text-[#e5c493]"
          >
            <ArrowLeft
              size={15}
              className="transition group-hover:-translate-x-1"
            />
            Back to home
          </button>
        </header>

        {/* Main */}
        <main className="flex flex-1 items-center justify-center px-5 py-12 sm:px-8 lg:px-12">
          <div className="grid w-full max-w-6xl items-center gap-14 lg:grid-cols-[1fr_0.9fr] lg:gap-20">

            {/* Left introduction */}
            <motion.div
              initial={{ opacity: 0, x: -28 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="hidden lg:block"
            >
              <div className="mb-8 flex items-center gap-3">
                <span className="h-px w-10 bg-[#c9a477]/70" />
                <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#d5b68b]">
                  Intelligent compliance platform
                </span>
              </div>

              <h1 className="max-w-xl font-serif text-6xl font-medium leading-[1.08] tracking-[-0.035em] text-[#f4ecdf] xl:text-7xl">
                Clarity begins
                <br />
                with a better
                <br />
                <span className="italic text-[#d6b27f]">
                  perspective.
                </span>
              </h1>

              <p className="mt-8 max-w-md text-sm leading-8 text-[#e8d8c2]/55">
                Bring policies, audit evidence and organizational knowledge
                together. Discover potential gaps and make informed compliance
                decisions with intelligence at every layer.
              </p>

              <div className="mt-12 space-y-5">
                {[
                  "Evidence-linked compliance insights",
                  "Persistent organizational memory",
                  "Proactive risk and audit tracking",
                ].map((item, index) => (
                  <motion.div
                    key={item}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.35 + index * 0.12, duration: 0.5 }}
                    className="flex items-center gap-4 text-sm text-[#e8d8c2]/75"
                  >
                    <CheckCircle2
                      size={17}
                      strokeWidth={1.5}
                      className="shrink-0 text-[#d2ad7b]"
                    />
                    {item}
                  </motion.div>
                ))}
              </div>

              <div className="mt-14 flex items-center gap-4">
                <div className="h-px w-16 bg-gradient-to-r from-[#c9a477]/60 to-transparent" />
                <span className="text-[9px] uppercase tracking-[0.3em] text-[#e8d8c2]/35">
                  A world of clarity. Built on intelligence.
                </span>
              </div>
            </motion.div>

            {/* Authentication card */}
            <motion.div
              initial={{ opacity: 0, y: 25, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.75, ease: "easeOut" }}
              className="mx-auto w-full max-w-[440px]"
            >
              <div className="relative overflow-hidden rounded-[28px] border border-[#d4b58a]/20 bg-[#17130f]/75 p-7 shadow-[0_20px_90px_rgba(0,0,0,0.4),0_0_55px_rgba(194,151,96,0.07)] backdrop-blur-2xl sm:p-10">

                {/* Fine gold top edge */}
                <div className="pointer-events-none absolute left-[12%] top-0 h-px w-[76%] bg-gradient-to-r from-transparent via-[#e0c092]/80 to-transparent shadow-[0_0_14px_2px_rgba(224,192,146,0.25)]" />

                {/* Soft card glow */}
                <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-[#c69a65]/[0.07] blur-[80px]" />

                <div className="relative">

                  {/* Card heading */}
                  <div className="mb-8 text-center">
                    <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d4b58a]/30 bg-[#d4b58a]/[0.08] text-[#dfc39c] shadow-[0_0_28px_rgba(212,181,138,0.1)]">
                      <ShieldCheck size={27} strokeWidth={1.4} />
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={mode}
                        initial={{ opacity: 0, y: 9 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -9 }}
                        transition={{ duration: 0.25 }}
                      >
                        <h2 className="font-serif text-3xl font-medium tracking-tight text-[#f4ecdf]">
                          {mode === "signin"
                            ? "Welcome back"
                            : mode === "signup"
                              ? "Create your account"
                              : "Reset your password"}
                        </h2>

                        <p className="mt-3 text-xs leading-6 text-[#e8d8c2]/45">
                          {mode === "signin"
                            ? "Sign in to access your compliance workspace."
                            : mode === "signup"
                              ? "Begin building a smarter compliance workspace."
                              : "Enter your email to begin the reset process."}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Mode tabs */}
                  {mode !== "forgot" && (
                    <div className="mb-7 grid grid-cols-2 rounded-xl border border-[#d4b58a]/15 bg-black/25 p-1">
                      <button
                        type="button"
                        onClick={() => changeMode("signin")}
                        className={`rounded-lg py-2.5 text-xs font-medium transition-all duration-300 ${
                          mode === "signin"
                            ? "border border-[#e1c49a]/20 bg-gradient-to-b from-[#d5b17e] to-[#b98c58] text-[#1a130c] shadow-[0_3px_18px_rgba(194,151,96,0.18)]"
                            : "text-[#e8d8c2]/45 hover:text-[#f4ecdf]"
                        }`}
                      >
                        Sign In
                      </button>

                      <button
                        type="button"
                        onClick={() => changeMode("signup")}
                        className={`rounded-lg py-2.5 text-xs font-medium transition-all duration-300 ${
                          mode === "signup"
                            ? "border border-[#e1c49a]/20 bg-gradient-to-b from-[#d5b17e] to-[#b98c58] text-[#1a130c] shadow-[0_3px_18px_rgba(194,151,96,0.18)]"
                            : "text-[#e8d8c2]/45 hover:text-[#f4ecdf]"
                        }`}
                      >
                        Create Account
                      </button>
                    </div>
                  )}

                  {/* Form */}
                  <form onSubmit={handleSubmit} className="space-y-5">

                    {mode === "signup" && (
                      <div>
                        <label className={labelClass}>Full name</label>
                        <div className={fieldClass}>
                          <UserRound
                            size={17}
                            className="shrink-0 text-[#c9a477]/70"
                          />
                          <input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your full name"
                            className={inputClass}
                            autoComplete="name"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className={labelClass}>Email address</label>
                      <div className={fieldClass}>
                        <Mail
                          size={17}
                          className="shrink-0 text-[#c9a477]/70"
                        />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@company.com"
                          className={inputClass}
                          autoComplete="email"
                        />
                      </div>
                    </div>

                    {mode !== "forgot" && (
                      <div>
                        <div className="mb-2 flex items-center justify-between">
                          <label className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#e8d8c2]/65">
                            Password
                          </label>

                          {mode === "signin" && (
                            <button
                              type="button"
                              onClick={() => changeMode("forgot")}
                              className="text-[11px] text-[#d5b17e] transition hover:text-[#f0d2a6]"
                            >
                              Forgot password?
                            </button>
                          )}
                        </div>

                        <div className={fieldClass}>
                          <LockKeyhole
                            size={17}
                            className="shrink-0 text-[#c9a477]/70"
                          />
                          <input
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            className={inputClass}
                            autoComplete={
                              mode === "signup"
                                ? "new-password"
                                : "current-password"
                            }
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="shrink-0 text-[#e8d8c2]/35 transition hover:text-[#d5b17e]"
                            aria-label="Toggle password visibility"
                          >
                            {showPassword ? (
                              <EyeOff size={17} />
                            ) : (
                              <Eye size={17} />
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {mode === "signup" && (
                      <div>
                        <label className={labelClass}>
                          Confirm password
                        </label>
                        <div className={fieldClass}>
                          <LockKeyhole
                            size={17}
                            className="shrink-0 text-[#c9a477]/70"
                          />
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) =>
                              setConfirmPassword(e.target.value)
                            }
                            placeholder="Confirm your password"
                            className={inputClass}
                            autoComplete="new-password"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword(!showConfirmPassword)
                            }
                            className="shrink-0 text-[#e8d8c2]/35 transition hover:text-[#d5b17e]"
                            aria-label="Toggle confirm password visibility"
                          >
                            {showConfirmPassword ? (
                              <EyeOff size={17} />
                            ) : (
                              <Eye size={17} />
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Feedback */}
                    <AnimatePresence mode="wait">
                      {error && (
                        <motion.div
                          key="error"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          role="alert"
                          className="overflow-hidden"
                        >
                          <div className="rounded-xl border border-red-400/20 bg-red-400/[0.08] px-4 py-3 text-xs leading-5 text-red-300">
                            {error}
                          </div>
                        </motion.div>
                      )}

                      {success && (
                        <motion.div
                          key="success"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          role="status"
                          className="overflow-hidden"
                        >
                          <div className="rounded-xl border border-[#c9a477]/20 bg-[#c9a477]/[0.08] px-4 py-3 text-xs leading-5 text-[#e4c99f]">
                            {success}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Submit */}
                    <button
                      type="submit"
                      className="group flex w-full items-center justify-center gap-2 rounded-xl border border-[#f0d5ad]/25 bg-gradient-to-r from-[#d8b582] via-[#c9a16d] to-[#b88a56] py-3.5 text-xs font-semibold tracking-wide text-[#1a130c] shadow-[0_5px_24px_rgba(194,151,96,0.18)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(194,151,96,0.3)] active:translate-y-0"
                    >
                      {mode === "signin"
                        ? "Sign In"
                        : mode === "signup"
                          ? "Create Account"
                          : "Send Reset Instructions"}

                      <ArrowRight
                        size={16}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </button>
                  </form>

                  {/* Forgot password navigation */}
                  {mode === "forgot" && (
                    <button
                      onClick={() => changeMode("signin")}
                      className="mt-6 flex w-full items-center justify-center gap-2 text-xs text-[#e8d8c2]/50 transition hover:text-[#d5b17e]"
                    >
                      <ArrowLeft size={14} />
                      Back to sign in
                    </button>
                  )}

                  {/* Sign in / signup switch */}
                  {mode !== "forgot" && (
                    <p className="mt-7 text-center text-xs text-[#e8d8c2]/40">
                      {mode === "signin"
                        ? "New to ComplyAI? "
                        : "Already have an account? "}

                      <button
                        onClick={() =>
                          changeMode(
                            mode === "signin" ? "signup" : "signin"
                          )
                        }
                        className="font-medium text-[#d5b17e] transition hover:text-[#f0d2a6]"
                      >
                        {mode === "signin"
                          ? "Create an account"
                          : "Sign in"}
                      </button>
                    </p>
                  )}

                  {/* Card footer */}
                  <div className="mt-7 flex items-center justify-center gap-2 border-t border-white/[0.07] pt-6 text-[10px] tracking-wide text-[#e8d8c2]/30">
                    <ShieldCheck size={13} className="text-[#c9a477]/65" />
                    Secure workspace access
                    <span className="text-[#c9a477]/50">·</span>
                    ComplyAI
                  </div>
                </div>
              </div>

              <p className="mt-6 px-4 text-center text-[10px] leading-5 text-[#e8d8c2]/30">
                By continuing, you agree to your organization's access and
                security policies.
              </p>
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
}
