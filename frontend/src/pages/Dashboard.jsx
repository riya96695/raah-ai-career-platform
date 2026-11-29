import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BellRing,
  Briefcase,
  CheckCircle2,
  Clock,
  Compass,
  FolderGit2,
  Globe,
  Layers,
  MessageSquareCode,
  Newspaper,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { api } from "../api";
import { STEPS, useApp, useResource } from "../state.jsx";
import { Bar, CheckIcon, ErrorBox, Panel, StatCard, Tag } from "../components/ui.jsx";

const PREP_PROMPTS = [
  "Give me 5 technical interview questions for my target role",
  "How should I frame my portfolio projects on my resume?",
  "Run a 15-minute mock interview and grade my answers",
];

export default function Dashboard() {
  const { session, account, toggleTask } = useApp();
  const hasPlan = !!session.done[4];
  const dash = useResource("dashboard", () => api.dashboard(session.uid), hasPlan);
  const d = dash.value;
  const [opps, setOpps] = useState([]);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    api.opportunities(session.uid)
      .then((r) => setOpps((r.opportunities || []).slice(0, 3)))
      .catch(() => {});
  }, [session.uid]);

  const i = STEPS.findIndex((_, k) => !session.done[k]);
  const next = STEPS[i === -1 ? STEPS.length - 1 : i];
  const firstName = account.name?.split(" ")[0] || "Student";
  const completedSteps = session.done.filter(Boolean).length;

  const completeNextTask = async (id) => {
    setBusyId(id);
    try { await toggleTask(id, true, { refreshDashboard: true }); } finally { setBusyId(null); }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-3.5">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-ink sm:text-xl">
            Good to see you, {firstName}
          </h1>
          <p className="mt-0.5 text-xs text-mute">
            {session.role
              ? <>Active career track: <span className="font-semibold text-ink">{session.role}</span></>
              : "Your personalised career command center."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink transition hover:bg-zinc-50"
          >
            <Globe className="h-3.5 w-3.5 text-indigo" /> Tech World Map
          </Link>
          <Link
            to={hasPlan ? "/roadmap" : next.path}
            className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-zinc-800"
          >
            {hasPlan ? "Open Roadmap" : `Continue: ${next.label}`} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Onboarding Banner — ONLY shown while setup isn't finished; disappears completely once Roadmap is saved! */}
      {!hasPlan && (
        <Panel variant="hero" className="flex flex-wrap items-center justify-between gap-5 p-5">
          <div className="max-w-xl">
            <div className="flex items-center gap-2">
              <span className="rounded bg-indigo-500/25 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-200">
                SETUP {completedSteps}/{STEPS.length}
              </span>
              <span className="text-xs text-zinc-400">Disappears once your roadmap is ready</span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-white">
              Finish your career setup — next up: {next.label}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-300">{next.hint}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/setup"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
            >
              <Layers className="h-3.5 w-3.5" /> View all steps
            </Link>
            <Link
              to={next.path}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-zinc-100"
            >
              Continue {next.label} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Panel>
      )}

      {hasPlan && dash.error && <ErrorBox message={dash.error} onRetry={dash.retry} />}

      {/* Clean KPI Row (Only shown cleanly without awkward wrapping) */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Compass}
          label="Target Role"
          value={session.role || "Unassigned"}
          sub={session.role ? "Active career track" : "Select in Career Setup"}
          tone="indigo"
        />
        <StatCard
          icon={TrendingUp}
          label="Roadmap Progress"
          value={hasPlan && d ? `${d.progress_percent}%` : "Pending"}
          sub={hasPlan && d ? `${d.milestones_reached} of ${d.weeks.length} milestones` : "Unlocks after quiz"}
          tone="jade"
        />
        <StatCard
          icon={CheckCircle2}
          label="Tasks Completed"
          value={hasPlan && d ? `${d.tasks_done}/${d.tasks_total}` : "0"}
          sub={hasPlan && d ? "Tracked across weeks" : "Generate plan to start"}
          tone="ink"
        />
        <StatCard
          icon={Clock}
          label="Study Hours"
          value={hasPlan && d ? `${d.hours_done}h` : "0h"}
          sub={hasPlan && d ? `of ${d.hours_total}h planned` : "Calibrated to your week"}
          tone="marigold"
        />
      </div>

      {/* Main Production Workspace Grid */}
      <div className="grid gap-5 lg:grid-cols-[1.3fr_0.9fr]">
        {/* Left Column: Active Tasks (when plan exists) OR Matched Opportunities + Intelligence */}
        <div className="space-y-5">
          {hasPlan && d && (
            <Panel className="p-0 overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
                <div>
                  <h2 className="text-sm font-bold text-ink">Up Next in Your Roadmap</h2>
                  <p className="text-[11px] text-mute">Tick off tasks directly from Overview</p>
                </div>
                <Link to="/roadmap" className="text-xs font-semibold text-indigo hover:underline">Full roadmap →</Link>
              </div>
              {d.next_tasks.length > 0 ? (
                <div className="divide-y divide-line">
                  {d.next_tasks.map((t) => (
                    <div key={t.id} className="flex items-center justify-between gap-3 px-5 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-ink">{t.title}</p>
                        <p className="mt-0.5 text-[11px] text-mute">Week {t.week} · {t.hours}h · {t.type}</p>
                      </div>
                      <button
                        onClick={() => completeNextTask(t.id)}
                        disabled={busyId === t.id}
                        className="inline-flex items-center gap-1 rounded-md border border-line bg-white px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-emerald-500 hover:text-emerald-700"
                      >
                        <CheckIcon className="h-3 w-3" /> {busyId === t.id ? "Saving" : "Done"}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="p-5 text-xs text-jade font-medium">All current roadmap tasks completed!</p>
              )}
              <div className="border-t border-line bg-zinc-50/70 px-5 py-3">
                <Bar value={d.progress_percent} label="Overall progress" />
              </div>
            </Panel>
          )}

          {/* Top Matched Opportunities */}
          <Panel className="overflow-hidden p-0">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-emerald-600" />
                <h2 className="text-sm font-bold text-ink">Top Matched Opportunities</h2>
              </div>
              <Link to="/opportunities" className="text-xs font-semibold text-indigo hover:underline">Open radar →</Link>
            </div>
            <div className="divide-y divide-line">
              {opps.length > 0 ? opps.map((op) => (
                <Link key={op.id} to="/opportunities" className="flex items-center justify-between gap-3 px-5 py-3 transition hover:bg-zinc-50">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-ink">{op.title}</p>
                    <p className="mt-0.5 truncate text-[11px] text-mute">{op.org} · Deadline {op.deadline}</p>
                  </div>
                  <Tag tone={op.match_percent >= 70 ? "jade" : "mist"}>{op.match_percent}% match</Tag>
                </Link>
              )) : (
                <div className="p-5 text-xs text-mute">Loading matched internships and hackathons...</div>
              )}
            </div>
          </Panel>

          {/* Compact Intelligence Quick Bar */}
          <div className="grid gap-3.5 sm:grid-cols-3">
            {[
              { to: "/digest", icon: Newspaper, title: "Tech Digest", sub: "Breaking release alerts" },
              { to: "/nudges", icon: BellRing, title: "Smart Nudges", sub: "Telegram & reminders" },
              { to: "/projects", icon: FolderGit2, title: "Projects", sub: "Portfolio blueprints" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.to} to={item.to} className="block">
                  <Panel className="card-3d p-4">
                    <Icon className="h-4 w-4 text-indigo" />
                    <p className="mt-2.5 text-xs font-bold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-[11px] text-mute">{item.sub}</p>
                  </Panel>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right Column: AI Mentor & Interview Prep */}
        <Panel className="flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between border-b border-line pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-zinc-950 text-amber-400">
                  <MessageSquareCode className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-ink">AI Mentor</h2>
                  <p className="text-[11px] text-mute">Mock interviews &amp; guidance</p>
                </div>
              </div>
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            </div>

            <div className="mt-4 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-mute">Suggested Prompts</p>
              {PREP_PROMPTS.map((p) => (
                <Link
                  key={p}
                  to={`/chat?prompt=${encodeURIComponent(p)}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-line bg-zinc-50/70 px-3 py-2 text-xs font-medium text-ink transition hover:border-zinc-300 hover:bg-white"
                >
                  <span className="line-clamp-1">{p}</span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-mute" />
                </Link>
              ))}
            </div>
          </div>

          <Link
            to="/chat"
            className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-ink px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-800"
          >
            Start Conversation <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Panel>
      </div>
    </div>
  );
}
