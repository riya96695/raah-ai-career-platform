import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, Sparkles, User } from "lucide-react";
import { api, setToken } from "../api";
import { useApp } from "../state.jsx";
import { BrandMark, Button, ErrorBox, Panel } from "../components/ui.jsx";

const field = "w-full rounded-xl border border-line bg-paper/40 py-3 pl-11 pr-4 text-[15px] outline-none transition focus:border-ink focus:bg-white focus:ring-2 focus:ring-ink/10";

export default function Login() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const { account, hydrate } = useApp();
  const [mode, setMode] = useState(params.get("mode") === "signup" ? "signup" : "login");
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  if (account) return <Navigate to={account.profile ? "/home" : "/profile"} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const r = mode === "signup" ? await api.signup(f) : await api.login({ email: f.email, password: f.password });
      setToken(r.token);
      const me = await api.me();
      hydrate(me);
      nav(me.profile ? "/home" : "/profile");
    } catch (x) {
      setErr(x.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* Left showcase */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0e1535] via-[#141f4c] to-[#1c2b66] p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-marigold/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-indigo/25 blur-3xl" />

        <Link to="/" className="relative w-fit rounded-lg outline-offset-4">
          <BrandMark dark size="lg" />
        </Link>

        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-semibold text-marigold">
            <Sparkles className="h-3.5 w-3.5" /> Personalised Career Companion
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight xl:text-5xl">
            From &ldquo;kya karun?&rdquo; to a structured plan you can follow.
          </h1>
          <ul className="mt-8 grid gap-3.5 text-base text-white/80">
            {[
              "Career paths matched to your skills and interests",
              "Role-calibrated skills quiz and visual gap radar",
              "Week-by-week roadmap adapted to your free hours",
              "Portfolio projects and an AI mentor in Hinglish or English",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-marigold" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white/50">
          Raah saves your journey, quiz scores, and roadmap progress automatically.
        </p>
      </div>

      {/* Right auth card */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md animate-fade-up">
          <div className="mb-8 flex justify-center lg:hidden">
            <Link to="/"><BrandMark /></Link>
          </div>

          <Panel variant="elevated" className="p-7 sm:p-8">
            <h2 className="text-2xl font-extrabold text-ink sm:text-3xl">
              {mode === "signup" ? "Create your account" : "Welcome back"}
            </h2>
            <p className="mt-1.5 text-sm text-mute">
              {mode === "signup"
                ? "Start your personalised career journey in 2 minutes."
                : "Log in to continue your roadmap and progress."}
            </p>

            <div className="mt-6 grid grid-cols-2 rounded-xl bg-mist p-1" role="tablist">
              {[
                ["signup", "Sign up"],
                ["login", "Log in"],
              ].map(([id, t]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={mode === id}
                  onClick={() => { setMode(id); setErr(null); }}
                  className={`rounded-lg py-2 text-sm font-semibold transition ${
                    mode === id ? "bg-white text-ink shadow-xs" : "text-mute hover:text-ink"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {err && <div className="mt-5"><ErrorBox message={err} /></div>}

            <form onSubmit={submit} className="mt-6 grid gap-4">
              {mode === "signup" && (
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-ink">Full name</span>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mute" />
                    <input className={field} placeholder="e.g. Riya Sharma" value={f.name} onChange={set("name")} autoComplete="name" required />
                  </div>
                </label>
              )}

              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink">Email address</span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mute" />
                  <input type="email" className={field} placeholder="you@example.com" value={f.email} onChange={set("email")} autoComplete="email" required />
                </div>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink">Password</span>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mute" />
                  <input
                    type={showPw ? "text" : "password"}
                    className={`${field} pr-11`}
                    placeholder="••••••••"
                    value={f.password}
                    onChange={set("password")}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    minLength={mode === "signup" ? 6 : undefined}
                    required
                  />
                  <button
                    type="button"
                    aria-label={showPw ? "Hide password" : "Show password"}
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-mute hover:text-ink"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {mode === "signup" && <span className="mt-1 block text-xs text-mute">Minimum 6 characters</span>}
              </label>

              <Button type="submit" disabled={busy} className="mt-2 w-full py-3">
                {busy ? "Please wait..." : mode === "signup" ? "Create account" : "Log in"}
                {!busy && <ArrowRight className="h-4 w-4" />}
              </Button>
            </form>
          </Panel>
        </div>
      </div>
    </div>
  );
}
