import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Award, CheckCircle2, Clock, Flag, RotateCcw, Sparkles, TrendingUp } from "lucide-react";
import { Bar as ReBar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "../api";
import { useApp, useResource } from "../state.jsx";
import { Bar, Button, CheckIcon, ErrorBox, FlagIcon, Loader, PageHeader, Panel, RingProgress, StatCard, Tag } from "../components/ui.jsx";

const TYPE_TONE = { learn: "indigo", practice: "marigold", project: "jade", review: "coral" };

export default function Progress() {
  const { session, clear, toggleTask } = useApp();
  const nav = useNavigate();
  const { value: d, loading, error, retry } = useResource("dashboard", () => api.dashboard(session.uid));
  const [err, setErr] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const complete = async (id) => {
    setErr(null);
    setBusyId(id);
    try { await toggleTask(id, true, { refreshDashboard: true }); } catch (e) { setErr(e.message); } finally { setBusyId(null); }
  };
  const reassess = () => { clear("quizResult", "gap", "projects"); nav("/quiz"); };

  if (error) return <ErrorBox message={error} onRetry={retry} />;
  if (loading || !d) return <Loader label="Loading your progress" hints={["Counting completed tasks", "Checking weekly milestones"]} />;

  const finished = d.tasks_total > 0 && d.tasks_done === d.tasks_total;
  const chartData = d.weeks.map((w) => ({
    name: `W${w.week}`,
    Completed: w.total ? Math.round((100 * w.done) / w.total) : 0,
  }));

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Step 7 of 7 • Progress Dashboard"
        title={finished ? `Roadmap complete, ${d.name}!` : `${d.name}, you are ${d.progress_percent}% through your plan`}
      >
        {finished
          ? `You completed every task on your ${d.role} roadmap. Re-assess your skills to level up your next journey.`
          : `Tracking your ${d.role} journey, milestone by milestone.`}
      </PageHeader>

      {err && <ErrorBox message={err} />}

      <Panel variant="hero" className="mb-6 flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <RingProgress percent={d.progress_percent} size={132} stroke={12} label="Progress" dark />
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-0.5 text-xs font-semibold text-marigold">
              <TrendingUp className="h-3.5 w-3.5" /> {d.role}
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-white">
              {d.milestones_reached} of {d.weeks.length} milestones reached
            </h2>
            <p className="mt-1 text-sm text-white/75">
              {d.tasks_done} tasks completed across {d.hours_done} hours of focused learning.
            </p>
          </div>
        </div>
        <Button variant="accent" onClick={() => nav("/roadmap")}>
          Open Roadmap
        </Button>
      </Panel>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon={CheckCircle2} label="Tasks done" value={d.tasks_done} sub={`/ ${d.tasks_total}`} tone="jade" />
        <StatCard icon={Clock} label="Hours studied" value={`${d.hours_done}h`} sub={`/ ${d.hours_total}h`} tone="indigo" />
        <StatCard icon={Flag} label="Milestones reached" value={d.milestones_reached} sub={`/ ${d.weeks.length}`} tone="marigold" />
      </div>

      {/* Horizontal Milestone Route + Chart */}
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Panel>
          <h2 className="mb-4 text-lg font-bold text-ink">Milestone Route</h2>
          <div className="overflow-x-auto pb-2">
            <ol className="flex min-w-max items-center">
              {d.weeks.map((w, i) => (
                <li key={w.week} className="flex items-center">
                  <span
                    title={`Week ${w.week}: ${w.milestone}`}
                    className={`grid h-11 w-11 place-items-center rounded-xl border-2 font-display text-sm font-extrabold transition ${
                      w.milestone_reached
                        ? "border-jade bg-jade text-white shadow-sm"
                        : w.done > 0
                          ? "border-marigold bg-marigold/20 text-ink"
                          : "border-line bg-paper text-mute"
                    }`}
                  >
                    {w.milestone_reached ? <CheckIcon /> : `W${w.week}`}
                  </span>
                  {i < d.weeks.length - 1 && (
                    <span className={`h-0.5 w-5 ${w.milestone_reached ? "bg-jade" : "bg-line"}`} />
                  )}
                </li>
              ))}
            </ol>
          </div>
          <p className="mt-4 text-xs text-mute">Green badges mark weeks where all tasks &amp; milestone goals are complete.</p>
        </Panel>

        <Panel>
          <h2 className="mb-2 text-lg font-bold text-ink">Weekly Completion (%)</h2>
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e9edf7" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#5a6482" }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#5a6482" }} axisLine={false} tickLine={false} width={32} />
              <Tooltip
                formatter={(v) => [`${v}%`, "Completed"]}
                contentStyle={{ borderRadius: "10px", border: "1px solid #e1e6f2", fontSize: "12px" }}
              />
              <ReBar dataKey="Completed" fill="#0d8a63" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      {d.next_tasks.length > 0 && (
        <Panel className="mb-6">
          <h2 className="mb-3 text-lg font-bold text-ink">Up next</h2>
          <div className="grid gap-3">
            {d.next_tasks.map((t) => (
              <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line/80 bg-paper/45 p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">{t.title}</p>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-mute">
                    <Tag tone={TYPE_TONE[t.type]}>{t.type}</Tag>
                    <span>Week {t.week}</span>
                    <span>• {t.hours}h</span>
                  </div>
                </div>
                <Button variant="jade" className="px-4 py-2 text-xs" disabled={busyId === t.id} onClick={() => complete(t.id)}>
                  <CheckIcon className="h-3.5 w-3.5" />
                  {busyId === t.id ? "Saving..." : "Mark done"}
                </Button>
              </div>
            ))}
          </div>
        </Panel>
      )}

      <Panel className="mb-6">
        <h2 className="mb-4 text-lg font-bold text-ink">Week by week breakdown</h2>
        <div className="grid gap-3">
          {d.weeks.map((w) => {
            const wpct = w.total ? Math.round((100 * w.done) / w.total) : 0;
            return (
              <div key={w.week} className="rounded-xl border border-line/80 bg-paper/35 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display font-bold text-ink">Week {w.week}: {w.focus}</span>
                  <span className="text-xs font-semibold text-mute">{w.done} / {w.total} tasks ({wpct}%)</span>
                </div>
                <div className="mt-2.5"><Bar value={wpct} tone={w.milestone_reached ? "jade" : "ink"} label={`Week ${w.week} progress`} /></div>
                <p className={`mt-2.5 flex items-center gap-2 text-xs font-semibold ${w.milestone_reached ? "text-jade" : "text-mute"}`}>
                  <FlagIcon className="h-3.5 w-3.5" /> {w.milestone}
                </p>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel variant="highlight" className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Award className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" />
          <p className="max-w-xl text-sm">
            <b>Learned something new?</b> Retake the skills quiz. Raah recalculates your skill gap and offers an updated roadmap.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="accent" onClick={reassess}>
            <RotateCcw className="h-4 w-4" /> Re-assess my skills
          </Button>
          <Button variant="ghost" onClick={() => nav("/chat")}>
            <Sparkles className="h-4 w-4 text-indigo" /> Ask AI Mentor
          </Button>
        </div>
      </Panel>
    </div>
  );
}
