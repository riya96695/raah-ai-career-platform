import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  BellRing,
  Briefcase,
  CheckCircle2,
  Compass,
  FolderGit2,
  Globe,
  Map,
  MessageSquareCode,
  Newspaper,
  Sparkles,
  Target,
} from "lucide-react";
import { STEPS, useApp } from "../state.jsx";
import { BrandMark } from "../components/ui.jsx";

const ROUTE = "M 30 165 C 160 165, 175 45, 310 55 S 475 165, 605 125 S 780 30, 970 60";

function RouteVisual() {
  const ref = useRef(null);
  const [geo, setGeo] = useState({ len: 2000, pts: [] });
  useLayoutEffect(() => {
    const p = ref.current;
    if (!p) return;
    const len = p.getTotalLength();
    setGeo({ len, pts: STEPS.map((_, i) => p.getPointAtLength((len * i) / (STEPS.length - 1))) });
  }, []);

  return (
    <svg viewBox="-30 -10 1060 230" className="w-full" role="img" aria-label="Your 7-step route on Raah">
      <defs>
        <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#818cf8" />
          <stop offset="50%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#fbbf24" />
        </linearGradient>
      </defs>
      <path d={ROUTE} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2.5" strokeDasharray="3 8" strokeLinecap="round" />
      <path ref={ref} d={ROUTE} fill="none" stroke="url(#routeGrad)" strokeWidth="3.5" strokeLinecap="round" className="route-draw" style={{ "--len": geo.len }} />
      {geo.pts.map((p, i) => {
        const above = i % 2 === 0;
        const first = i === 0;
        return (
          <g key={STEPS[i].path}>
            <circle cx={p.x} cy={p.y} r={first ? 9 : 7} fill={first ? "#fbbf24" : "#0b1120"} stroke="#818cf8" strokeWidth="2.5" />
            <text x={p.x} y={above ? p.y - 18 : p.y + 28} textAnchor="middle" fontSize="14" fontWeight="600" fill="#f8fafc" style={{ fontFamily: "Sora, system-ui, sans-serif" }}>
              {STEPS[i].label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Interactive3DPreview() {
  const [tilt, setTilt] = useState({ rx: 4, ry: -8 });
  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: (-y * 10).toFixed(2), ry: (x * 12).toFixed(2) });
  };

  return (
    <div
      className="perspective-stage relative py-4"
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 4, ry: -8 })}
    >
      <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-indigo-500/20 via-emerald-500/10 to-amber-500/20 blur-2xl" />
      <div
        className="tilt-3d relative rounded-2xl border border-white/15 bg-slate-900/90 p-5 text-white shadow-[0_30px_70px_-15px_rgba(0,0,0,0.6)] backdrop-blur-md"
        style={{ transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }}
      >
        {/* Window Chrome */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <span className="rounded bg-white/8 px-2 py-0.5 font-mono text-[10px] text-slate-300">raah.ai / workspace</span>
        </div>

        {/* 3D Floating Layer Cards */}
        <div className="mt-4 grid grid-cols-3 gap-2.5" style={{ transform: "translateZ(20px)" }}>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <p className="text-[10px] text-slate-400">Readiness</p>
            <p className="mt-1 font-display text-xl font-bold text-emerald-400 tabular-nums">78%</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <p className="text-[10px] text-slate-400">Matched Role</p>
            <p className="mt-1 truncate font-display text-xs font-semibold text-white">AI / ML Eng</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <p className="text-[10px] text-slate-400">Opportunities</p>
            <p className="mt-1 font-display text-xl font-bold text-amber-300 tabular-nums">12</p>
          </div>
        </div>

        <div className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3.5" style={{ transform: "translateZ(30px)" }}>
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200">Skill Gap Radar</span>
            <span className="text-[10px] text-emerald-400">Verified via Quiz</span>
          </div>
          <div className="mt-2.5 space-y-2">
            {[
              ["Python & Data", 88, "bg-emerald-400"],
              ["PyTorch 2.x", 54, "bg-amber-400"],
              ["System APIs", 42, "bg-rose-400"],
            ].map(([name, val, col]) => (
              <div key={name} className="space-y-1">
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span>{name}</span><span className="tabular-nums">{val}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className={`h-full rounded-full ${col}`} style={{ width: `${val}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between rounded-xl border border-indigo-400/25 bg-indigo-500/15 px-3.5 py-2.5 text-xs" style={{ transform: "translateZ(38px)" }}>
          <span className="flex items-center gap-2 text-indigo-200">
            <BellRing className="h-3.5 w-3.5 text-amber-300" />
            <span>Smart Nudge: &ldquo;20 min Python task ready&rdquo;</span>
          </span>
          <span className="rounded bg-indigo-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">Telegram</span>
        </div>
      </div>
    </div>
  );
}

const FEATURES = [
  { icon: Globe, title: "Zero-Knowledge Mode", desc: "Tech World Map + 2-minute interactive Taste Tests for students starting from scratch." },
  { icon: Target, title: "Diagnostic Skill Quiz", desc: "Role-calibrated MCQs verify your real level and separate strengths from blind spots." },
  { icon: BarChart3, title: "Skill Gap Radar", desc: "Compare your current proficiency against entry-level benchmarks per skill." },
  { icon: Map, title: "Adaptive Weekly Roadmap", desc: "Week-by-week plan tuned to your weekly hours, with live milestone tracking." },
  { icon: Briefcase, title: "Opportunity Radar", desc: "Match internships & hackathons to your skills and draft AI cover notes in one click." },
  { icon: Newspaper, title: "Daily Tech Digest & Nudges", desc: "Role-filtered breaking-change alerts plus automated In-App & Telegram nudges." },
];

export default function Welcome() {
  const { account } = useApp();
  const resume = account ? (account.profile ? "/home" : "/profile") : null;

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Dark 3D SaaS Hero Shell */}
      <div className="relative overflow-hidden bg-[#0b1120] text-white">
        <div className="bg-grid-dark pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute top-0 left-1/2 h-96 w-[700px] -translate-x-1/2 rounded-full bg-indigo-600/15 blur-3xl" />

        <header className="relative z-10 border-b border-white/10">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
            <Link to="/"><BrandMark dark size="sm" /></Link>
            <nav className="hidden items-center gap-6 text-xs font-medium text-slate-300 md:flex">
              <a href="#pipeline" className="hover:text-white">Pipeline</a>
              <a href="#capabilities" className="hover:text-white">Capabilities</a>
            </nav>
            <div className="flex items-center gap-2.5">
              {resume ? (
                <Link to={resume} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-slate-100">
                  Open Workspace <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <>
                  <Link to="/login" className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white">Log in</Link>
                  <Link to="/login?mode=signup" className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-400">
                    Get started <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </>
              )}
            </div>
          </div>
        </header>

        <section className="relative z-10 mx-auto max-w-6xl px-6 py-14 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-indigo-200">
                <Sparkles className="h-3 w-3 text-amber-400" />
                AI-Powered Career Development Platform
              </div>
              <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">
                Know where you stand.{" "}
                <span className="bg-gradient-to-r from-indigo-300 via-emerald-300 to-amber-300 bg-clip-text text-transparent">
                  Know what to do next.
                </span>
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
                From zero tech knowledge to internship-ready. Raah assesses your skills, exposes real gaps, builds an adaptive weekly plan, and connects you to live opportunities.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {resume ? (
                  <Link to={resume} className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-sm hover:bg-slate-100">
                    Continue as {account.name.split(" ")[0]} <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link to="/login?mode=signup" className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-sm hover:bg-slate-100">
                      Create free account <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link to="/login" className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
                      Log in
                    </Link>
                  </>
                )}
              </div>

              <div className="mt-7 flex flex-wrap gap-5 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Hinglish &amp; English</span>
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Gemini 2.5 Flash</span>
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Telegram Smart Nudges</span>
              </div>
            </div>

            <Interactive3DPreview />
          </div>

          <div id="pipeline" className="mt-14 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">7-Stage Career Pipeline</span>
              <span className="text-[11px] text-slate-400">Move from confusion to execution</span>
            </div>
            <RouteVisual />
          </div>
        </section>
      </div>

      {/* Clean Capabilities Bento */}
      <section id="capabilities" className="mx-auto max-w-6xl px-6 py-14">
        <div className="max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo">Platform Capabilities</p>
          <h2 className="mt-1.5 text-2xl font-bold text-ink sm:text-3xl">Engineered for clarity, not noise</h2>
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="card-3d rounded-xl border border-line bg-white p-5">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-indigo">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <h3 className="mt-3.5 text-sm font-bold text-ink">{f.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-mute">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-line bg-white py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-mute">
          <BrandMark size="sm" />
          <p>Built with FastAPI, React 19, Tailwind CSS, Recharts &amp; Google Gemini.</p>
        </div>
      </footer>
    </div>
  );
}
