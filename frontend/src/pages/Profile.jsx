import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, Clock, Compass, Cpu, Globe, GraduationCap, Languages, Sparkles } from "lucide-react";
import { api } from "../api";
import { useApp } from "../state.jsx";
import { Button, Chips, ErrorBox, Loader, PageHeader, Panel } from "../components/ui.jsx";

const INTERESTS = ["AI / ML", "Web development", "Data analysis", "Cybersecurity", "App development", "Cloud / DevOps", "Game development", "Not sure yet"];
const SKILL_SUGGESTIONS = ["Python", "Basic Mathematics", "HTML", "CSS", "JavaScript", "C++", "Java", "SQL", "Git", "React", "Excel"];
const PRESETS = [
  {
    label: "Sample 1: AI/ML & Data (2nd Yr • Python, Math)",
    data: {
      education: "B.Tech Computer Science",
      year: "2nd year",
      starting_level: "some",
      skills: ["Python", "Basic Mathematics"],
      interests: ["AI / ML", "Problem Solving"],
      career_goal: "Not sure",
      hours_per_week: 10,
      timeline_weeks: 12,
      language: "english",
    },
  },
  {
    label: "Sample 2: Full Stack (Beginner • HTML, CSS, JS)",
    data: {
      education: "B.Tech Computer Science",
      year: "2nd year",
      starting_level: "some",
      skills: ["HTML", "CSS", "JavaScript"],
      interests: ["Web development", "Problem Solving"],
      career_goal: "Full Stack Developer",
      hours_per_week: 10,
      timeline_weeks: 12,
      language: "english",
    },
  },
];
const LEVELS = [
  { id: "zero", title: "Fresh start", text: "Mujhe tech industry ke baare mein kuch nahi pata" },
  { id: "some", title: "Some basics", text: "Thoda pata hai, par direction nahi hai" },
  { id: "skilled", title: "I have skills", text: "Skills hain, bas career path chahiye" },
];
const field = "w-full rounded-xl border border-line bg-paper/40 px-4 py-3 text-[15px] outline-none transition focus:border-ink focus:bg-white focus:ring-2 focus:ring-ink/10";
const legend = "mb-2 block text-sm font-semibold text-ink";

function SectionTitle({ step, icon: Icon, title, subtitle }) {
  return (
    <div className="mb-4 flex items-start gap-3 border-b border-line/80 pb-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-ink/8 text-ink">
        <Icon className="h-4.5 w-4.5" />
      </span>
      <div>
        <h2 className="text-lg font-bold text-ink">{step}. {title}</h2>
        {subtitle && <p className="text-xs text-mute">{subtitle}</p>}
      </div>
    </div>
  );
}

export default function Profile() {
  const nav = useNavigate();
  const { session, account, hydrate, setData } = useApp();
  const [f, setF] = useState({
    name: account?.name || "",
    education: "B.Tech Computer Science",
    year: "3rd year",
    starting_level: "some",
    skills: [],
    interests: [],
    career_goal: "",
    hours_per_week: 10,
    timeline_weeks: 12,
    language: "hinglish",
    ...(account?.profile || {}),
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const created = useRef(null);

  const set = (k, v) => { created.current = null; setF((p) => ({ ...p, [k]: v })); };

  const submit = async () => {
    setBusy(true);
    setErr(null);
    try {
      const payload = { ...f, name: f.name.trim(), career_goal: f.career_goal.trim() || "Not sure" };
      await api.saveProfile(session.uid, payload);
      hydrate({ ...account, name: payload.name, profile: payload });
      setData("careers", await api.careers(session.uid));
      nav("/careers");
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (busy) return <Loader label="Finding careers that fit you" />;

  return (
    <div className="animate-fade-up">
      <PageHeader eyebrow="Step 1 of 7 • Onboarding" title="Tell us where you are today">
        Your answers shape every recommendation you get. Be honest — nobody is grading you.
        {account?.profile && " Update anything and Raah refreshes your career paths."}
      </PageHeader>

      {err && <ErrorBox message={err} onRetry={submit} />}

      <Panel variant="subtle" className="mb-5 flex flex-wrap items-center justify-between gap-3 p-3.5">
        <span className="text-xs font-semibold text-ink">Quick Demo Presets:</span>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setF((prev) => ({ ...prev, ...p.data }))}
              className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-2xs transition hover:border-indigo hover:text-indigo"
            >
              {p.label}
            </button>
          ))}
        </div>
      </Panel>

      <div className="grid gap-6">
        <Panel>
          <SectionTitle step="1" icon={GraduationCap} title="Academic Background" subtitle="Your current degree and college stage" />
          <div className="grid gap-5 md:grid-cols-3">
            <label className="block">
              <span className={legend}>Your name</span>
              <input className={field} value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="given-name" />
            </label>
            <label className="block">
              <span className={legend}>Education</span>
              <input className={field} value={f.education} onChange={(e) => set("education", e.target.value)} placeholder="e.g. B.Tech Computer Science" />
            </label>
            <label className="block">
              <span className={legend}>Year</span>
              <select className={field} value={f.year} onChange={(e) => set("year", e.target.value)}>
                {["1st year", "2nd year", "3rd year", "4th year", "Graduated"].map((y) => <option key={y}>{y}</option>)}
              </select>
            </label>
          </div>
        </Panel>

        <Panel>
          <SectionTitle step="2" icon={BookOpen} title="Current Tech Comfort" subtitle="Where are you starting from?" />
          <div className="grid gap-3 md:grid-cols-3">
            {LEVELS.map((l) => {
              const active = f.starting_level === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => set("starting_level", l.id)}
                  className={`rounded-2xl border p-4 text-left transition-all ${
                    active
                      ? "border-ink bg-gradient-to-br from-ink to-ink-soft text-white shadow-md shadow-ink/15"
                      : "border-line bg-paper/40 hover:border-ink/40 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <b className="font-display text-base">{l.title}</b>
                    <span className={`h-3 w-3 rounded-full ${active ? "bg-marigold" : "bg-line"}`} />
                  </div>
                  <span className={`mt-1.5 block text-sm ${active ? "text-white/80" : "text-mute"}`}>{l.text}</span>
                </button>
              );
            })}
          </div>
          {f.starting_level === "zero" && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-marigold/40 bg-marigold/12 p-4">
              <div className="flex items-start gap-3">
                <Globe className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" />
                <p className="text-sm text-ink">
                  <b>Zero-Knowledge Mode unlocked!</b> Pehle Tech World Map dekho aur 2-minute interactive Taste Test try karo — bina coding ke samjho kaunsa field pasand aata hai.
                </p>
              </div>
              <Link
                to="/explore"
                className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-xs font-bold text-white transition hover:bg-ink-soft"
              >
                Open Tech World Map <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </Panel>

        <Panel>
          <SectionTitle step="3" icon={Cpu} title="Skills, Interests &amp; Goal" subtitle="Add what you already know and what excites you" />
          <div className="grid gap-6">
            <div>
              <span className={legend}>Skills you already have (type and press Enter, or click below)</span>
              <Chips value={f.skills} onChange={(v) => set("skills", v)} suggestions={SKILL_SUGGESTIONS} placeholder="Python, HTML, Excel..." />
            </div>
            <div>
              <span className={legend}>What interests you?</span>
              <Chips value={f.interests} onChange={(v) => set("interests", v)} suggestions={INTERESTS} placeholder="Add your own interest" />
            </div>
            <label className="block">
              <span className={legend}>Career goal (leave empty if you are not sure)</span>
              <div className="relative">
                <Compass className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mute" />
                <input className={`${field} pl-10`} value={f.career_goal} onChange={(e) => set("career_goal", e.target.value)} placeholder="Not sure (AI will suggest best roles)" />
              </div>
            </label>
          </div>
        </Panel>

        <Panel>
          <SectionTitle step="4" icon={Clock} title="Schedule &amp; Language" subtitle="So your roadmap actually fits your week" />
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-line bg-paper/50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">Weekly study time</span>
                <span className="rounded-lg bg-ink px-2.5 py-0.5 text-xs font-bold text-white">{f.hours_per_week} hrs/wk</span>
              </div>
              <input type="range" min="2" max="40" className="mt-4 w-full accent-ink" value={f.hours_per_week} onChange={(e) => set("hours_per_week", +e.target.value)} />
              <div className="mt-1 flex justify-between text-[11px] text-mute"><span>2h</span><span>20h</span><span>40h</span></div>
            </div>

            <div className="rounded-2xl border border-line bg-paper/50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">Target timeline</span>
                <span className="rounded-lg bg-marigold px-2.5 py-0.5 text-xs font-bold text-ink">{f.timeline_weeks} weeks</span>
              </div>
              <input type="range" min="4" max="24" className="mt-4 w-full accent-ink" value={f.timeline_weeks} onChange={(e) => set("timeline_weeks", +e.target.value)} />
              <div className="mt-1 flex justify-between text-[11px] text-mute"><span>4w</span><span>12w</span><span>24w</span></div>
            </div>

            <div className="rounded-2xl border border-line bg-paper/50 p-4">
              <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                <Languages className="h-4 w-4 text-indigo" /> Mentor language
              </span>
              <div className="mt-3 flex gap-2">
                {[["hinglish", "Hinglish"], ["english", "English"]].map(([id, t]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={f.language === id}
                    onClick={() => set("language", id)}
                    className={`flex-1 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                      f.language === id ? "border-ink bg-ink text-white shadow-xs" : "border-line bg-white text-ink hover:border-ink/40"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Panel>

        <div className="flex items-center justify-end gap-4">
          <Button disabled={!f.name.trim()} onClick={submit} className="px-7 py-3.5 text-base">
            <Sparkles className="h-4 w-4 text-marigold" /> Find my career paths <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
