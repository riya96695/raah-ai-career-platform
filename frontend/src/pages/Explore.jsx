import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Cloud,
  Code2,
  Database,
  Globe,
  Play,
  Server,
  Shield,
  Sparkles,
} from "lucide-react";
import { api } from "../api";
import { useApp } from "../state.jsx";
import { Bar, Button, ErrorBox, Loader, PageHeader, Panel, Tag } from "../components/ui.jsx";

const DOMAIN_ICONS = {
  frontend: Code2,
  backend: Server,
  ai_ml: Bot,
  data: Database,
  cyber: Shield,
  cloud: Cloud,
};

const INTEREST_QUESTIONS = [
  {
    key: "thinking_style",
    label: "1. Which activity sounds most fun on a Sunday?",
    options: [
      "Redesigning an app screen so it looks super clean",
      "Solving logical riddles & figuring out how things work behind the curtain",
      "Spotting hidden patterns in cricket stats or marksheets",
      "Testing how secure a lock or system is and finding loopholes",
    ],
  },
  {
    key: "favorite_activity",
    label: "2. When you use Instagram or Zomato, what makes you curious?",
    options: [
      "How the buttons, colors, and animations feel so smooth",
      "How my order/payment goes through without getting lost",
      "How it magically knows which reel or food I will like next",
      "How it handles lakhs of users at once without crashing",
    ],
  },
  {
    key: "curiosity_topic",
    label: "3. Pick one superpower you wish you had:",
    options: [
      "Build any website or app interface people love using",
      "Teach computers to understand language, images, or predict outcomes",
      "Turn messy raw spreadsheets into clear business decisions",
      "Protect users from scams, leaks, and hackers",
    ],
  },
  {
    key: "work_style",
    label: "4. How do you prefer learning something new?",
    options: [
      "Visual results immediately on screen",
      "Step-by-step logic and experiments",
      "Working with real numbers and tables",
      "Hands-on system puzzles and terminals",
    ],
  },
];

function TasteTestSandbox({ domain, onFinish }) {
  // Interactive mini-experiments so a zero-knowledge student feels what each field actually does
  const [btnColor, setBtnColor] = useState("#12193d");
  const [btnRadius, setBtnRadius] = useState(12);
  const [btnLabel, setBtnLabel] = useState("Join Raah");

  const [spamWords, setSpamWords] = useState(["FREE PRIZE", "Urgent OTP"]);
  const [apiStatus, setApiStatus] = useState(null);
  const [minPkg, setMinPkg] = useState(6);
  const [pw, setPw] = useState("rahul123");
  const [pods, setPods] = useState(1);

  if (!domain) return null;

  const toggleWord = (w) =>
    setSpamWords((prev) => (prev.includes(w) ? prev.filter((x) => x !== w) : [...prev, w]));

  const spamScore = Math.min(
    99,
    12 +
      (spamWords.includes("FREE PRIZE") ? 38 : 0) +
      (spamWords.includes("Urgent OTP") ? 34 : 0) +
      (spamWords.includes("Click Link Now") ? 22 : 0) -
      (spamWords.includes("Class at 10am") ? 18 : 0)
  );

  const students = [
    { name: "Aarav", skill: "Python + ML", lpa: 9.5 },
    { name: "Diya", skill: "SQL + PowerBI", lpa: 7.2 },
    { name: "Kabir", skill: "Excel Basics", lpa: 4.5 },
    { name: "Meera", skill: "Python + SQL + ML", lpa: 11.8 },
  ].filter((s) => s.lpa >= minPkg);

  const pwScore = (pw.length >= 10 ? 40 : 15) + (/[A-Z]/.test(pw) ? 20 : 0) + (/[0-9]/.test(pw) ? 20 : 0) + (/[^A-Za-z0-9]/.test(pw) ? 20 : 0);
  const latency = Math.max(28, Math.round(420 / pods));

  return (
    <Panel variant="elevated" className="mt-6 border-indigo/30 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <Tag tone="indigo">2-Minute Taste Test</Tag>
          <h3 className="mt-1.5 text-xl font-extrabold text-ink">Try {domain.title} live</h3>
          <p className="text-xs text-mute">No coding needed — play with the controls below to feel what this role does.</p>
        </div>
        <Button variant="jade" onClick={() => onFinish(domain)}>
          <CheckCircle2 className="h-4 w-4" /> I like this! Explore {domain.role}
        </Button>
      </div>

      <div className="mt-5">
        {domain.taste_test_type === "ui" && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <label className="block text-sm font-semibold">
                Button Text
                <input value={btnLabel} onChange={(e) => setBtnLabel(e.target.value)} className="mt-1 w-full rounded-xl border border-line px-3 py-2 text-sm" />
              </label>
              <label className="block text-sm font-semibold">
                Corner Roundness: {btnRadius}px
                <input type="range" min="0" max="30" value={btnRadius} onChange={(e) => setBtnRadius(+e.target.value)} className="mt-1 w-full accent-ink" />
              </label>
              <div className="flex gap-2">
                {["#12193d", "#0d8a63", "#4f46e5", "#d94336"].map((c) => (
                  <button key={c} type="button" onClick={() => setBtnColor(c)} className="h-8 w-8 rounded-full border-2 border-white shadow-sm" style={{ background: c }} />
                ))}
              </div>
            </div>
            <div className="grid place-items-center rounded-2xl border border-dashed border-line bg-paper/70 p-8">
              <button
                type="button"
                style={{ backgroundColor: btnColor, borderRadius: `${btnRadius}px` }}
                className="px-7 py-3.5 font-display text-base font-bold text-white shadow-md transition-all"
              >
                {btnLabel || "Button"}
              </button>
              <p className="mt-4 text-xs text-mute">This is what Frontend devs craft — instant visual feedback!</p>
            </div>
          </div>
        )}

        {domain.taste_test_type === "ai" && (
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-ink">Toggle words inside an incoming email:</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {["FREE PRIZE", "Urgent OTP", "Click Link Now", "Class at 10am"].map((w) => {
                  const on = spamWords.includes(w);
                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => toggleWord(w)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        on ? "border-ink bg-ink text-white" : "border-line bg-white text-ink"
                      }`}
                    >
                      {on ? "✓ " : "+ "} {w}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="rounded-2xl border border-line bg-paper/60 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-mute">AI Model Spam Prediction</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-ink">{spamScore}% {spamScore > 60 ? "Spam" : "Safe"}</p>
              <div className="mt-3"><Bar value={spamScore} tone={spamScore > 60 ? "marigold" : "jade"} label="Spam score" /></div>
              <p className="mt-3 text-xs text-mute">AI/ML engineers train models to weigh signals like these automatically!</p>
            </div>
          </div>
        )}

        {domain.taste_test_type === "api" && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <p className="text-sm font-semibold text-ink">Simulate a Backend API Request:</p>
              <Button onClick={() => setApiStatus({ status: 200, user: "Riya", streak_days: 5, next_task: "Python Loops" })}>
                <Play className="h-4 w-4" /> Send GET /api/student/progress
              </Button>
              <p className="text-xs text-mute">Whenever an app loads your profile or saves data, a Backend API answers in milliseconds.</p>
            </div>
            <pre className="overflow-x-auto rounded-2xl bg-[#0e1535] p-4 font-mono text-xs text-emerald-300">
              {apiStatus ? JSON.stringify(apiStatus, null, 2) : "// Click Send to inspect the JSON response..."}
            </pre>
          </div>
        )}

        {domain.taste_test_type === "data" && (
          <div className="space-y-4">
            <label className="block text-sm font-semibold text-ink">
              Filter students with salary package ≥ ₹{minPkg} LPA ({students.length} matching)
              <input type="range" min="4" max="11" value={minPkg} onChange={(e) => setMinPkg(+e.target.value)} className="mt-2 block w-full max-w-sm accent-ink" />
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              {students.map((s) => (
                <div key={s.name} className="flex items-center justify-between rounded-xl border border-line bg-paper/50 px-4 py-2.5 text-sm">
                  <span><b>{s.name}</b> · {s.skill}</span>
                  <Tag tone="jade">₹{s.lpa} LPA</Tag>
                </div>
              ))}
            </div>
          </div>
        )}

        {domain.taste_test_type === "security" && (
          <div className="grid gap-5 md:grid-cols-2">
            <label className="block text-sm font-semibold text-ink">
              Test a password like a Security Analyst:
              <input value={pw} onChange={(e) => setPw(e.target.value)} className="mt-2 w-full rounded-xl border border-line px-3.5 py-2.5 text-sm" />
            </label>
            <div className="rounded-2xl border border-line bg-paper/60 p-4">
              <p className="text-xs font-bold uppercase text-mute">Crack Resistance</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-ink">{pwScore}/100</p>
              <div className="mt-2"><Bar value={pwScore} tone={pwScore >= 80 ? "jade" : "marigold"} label="Password score" /></div>
            </div>
          </div>
        )}

        {domain.taste_test_type === "cloud" && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-paper/50 p-5">
            <div>
              <p className="text-sm font-bold text-ink">Traffic Spike: 10,000 students logged in!</p>
              <p className="text-xs text-mute">Running Servers: <b>{pods}</b> · Response Latency: <b className={latency > 150 ? "text-coral" : "text-jade"}>{latency} ms</b></p>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setPods((p) => Math.max(1, p - 1))}>- Scale Down</Button>
              <Button onClick={() => setPods((p) => Math.min(8, p + 1))}>+ Auto-Scale Server</Button>
            </div>
          </div>
        )}
      </div>
    </Panel>
  );
}

export default function Explore() {
  const { session, account, chooseRole } = useApp();
  const nav = useNavigate();
  const [domains, setDomains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const [activeTaste, setActiveTaste] = useState(null);

  const [answers, setAnswers] = useState({
    thinking_style: INTEREST_QUESTIONS[0].options[0],
    favorite_activity: INTEREST_QUESTIONS[1].options[0],
    curiosity_topic: INTEREST_QUESTIONS[2].options[0],
    work_style: INTEREST_QUESTIONS[3].options[0],
  });
  const [recBusy, setRecBusy] = useState(false);
  const [advice, setAdvice] = useState(null);

  useEffect(() => {
    api.exploreMap()
      .then((r) => setDomains(r.domains || []))
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  }, []);

  const findMyWorld = async () => {
    setRecBusy(true);
    setErr(null);
    try {
      const r = await api.exploreRecommend(session.uid, answers);
      setAdvice(r);
    } catch (e) {
      setErr(e.message);
    } finally {
      setRecBusy(false);
    }
  };

  const pickWorld = async (domain) => {
    try {
      await api.select(session.uid, domain.role);
      chooseRole(domain.role);
      nav("/quiz");
    } catch {
      nav("/profile");
    }
  };

  if (loading) return <Loader label="Opening Tech World Map" hints={["Preparing simple Hinglish explanations", "Loading interactive Taste Tests"]} />;

  return (
    <div className="animate-fade-up">
      <PageHeader eyebrow="Zero-Knowledge Mode" title="Explore the Tech World — no jargon">
        {account?.name?.split(" ")[0]}, agar B.Tech aur tech roles bilkul naye lagte hain toh yahan se start karo. Dekho log actually kya banate hain aur 2-minute Taste Test try karo!
      </PageHeader>

      {err && <ErrorBox message={err} />}

      {/* Tech World Map Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {domains.map((d) => {
          const Icon = DOMAIN_ICONS[d.id] || Globe;
          const isOpen = activeTaste?.id === d.id;
          return (
            <Panel key={d.id} className={`flex flex-col p-5 transition-all ${isOpen ? "ring-2 ring-indigo" : "hover:shadow-lg"}`}>
              <div className="flex items-start justify-between gap-2">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-marigold">
                  <Icon className="h-5 w-5" />
                </span>
                <Tag tone="jade">{d.avg_fresher_range}</Tag>
              </div>
              <h2 className="mt-3.5 text-lg font-extrabold text-ink">{d.title}</h2>
              <p className="mt-1 text-xs font-medium text-indigo">{d.tagline}</p>
              <p className="mt-3 text-sm text-ink-soft"><b>Banate kya hain:</b> {d.what_they_build}</p>
              <p className="mt-2 rounded-xl bg-paper/70 px-3 py-2 text-xs text-mute">
                <b>Daily life example:</b> {d.real_life_example}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {d.starter_skills.map((s) => <Tag key={s}>{s}</Tag>)}
              </div>
              <div className="flex-1" />
              <div className="mt-4 flex gap-2">
                <Button variant={isOpen ? "accent" : "ghost"} className="flex-1 px-3 py-2 text-xs" onClick={() => setActiveTaste(isOpen ? null : d)}>
                  <Play className="h-3.5 w-3.5" /> {isOpen ? "Hide Taste Test" : "2-min Taste Test"}
                </Button>
              </div>
            </Panel>
          );
        })}
      </div>

      {/* Live Interactive Taste Test */}
      <TasteTestSandbox domain={activeTaste} onFinish={pickWorld} />

      {/* Non-Technical Interest Quiz */}
      <Panel className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <Tag tone="marigold">Zero-Coding Discovery Quiz</Tag>
            <h2 className="mt-2 text-2xl font-extrabold text-ink">Still confused? Answer 4 fun questions</h2>
            <p className="text-sm text-mute">No coding knowledge required — AI maps your natural mindset to the right tech path.</p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {INTEREST_QUESTIONS.map((q) => (
            <div key={q.key} className="space-y-2.5">
              <p className="text-sm font-bold text-ink">{q.label}</p>
              <div className="grid gap-2">
                {q.options.map((opt) => {
                  const active = answers[q.key] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, [q.key]: opt }))}
                      className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                        active ? "border-ink bg-ink text-white shadow-xs" : "border-line bg-paper/45 text-ink hover:border-ink/40"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <Button onClick={findMyWorld} disabled={recBusy}>
            <Sparkles className="h-4 w-4 text-marigold" />
            {recBusy ? "Thinking..." : "Show which tech world suits me"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        {advice && (
          <div className="mt-6 space-y-4 border-t border-line pt-6 animate-fade-up">
            <p className="rounded-2xl bg-marigold/15 p-4 text-sm font-medium text-ink">{advice.intro}</p>
            <div className="grid gap-4 md:grid-cols-3">
              {advice.matches.map((m) => (
                <div key={m.domain_id} className="flex flex-col rounded-2xl border border-line bg-paper/45 p-4">
                  <div className="flex items-center justify-between">
                    <b className="font-display text-base text-ink">{m.role}</b>
                    <Tag tone="jade">{m.fit_percent}% fit</Tag>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-ink-soft">{m.plain_explanation}</p>
                  <p className="mt-2 text-xs text-mute"><b>Example:</b> {m.real_example}</p>
                  <div className="flex-1" />
                  <Button
                    variant="ghost"
                    className="mt-4 w-full py-2 text-xs"
                    onClick={() => {
                      const d = domains.find((x) => x.id === m.domain_id);
                      if (d) setActiveTaste(d);
                    }}
                  >
                    Try Taste Test →
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}
