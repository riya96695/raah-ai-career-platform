import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, Check, ChevronDown, ChevronUp, Clock, RefreshCw, Sparkles } from "lucide-react";
import { api } from "../api";
import { useApp, useResource } from "../state.jsx";
import { Bar, Button, ConfirmModal, ErrorBox, FlagIcon, Loader, PageHeader, Panel, Tag } from "../components/ui.jsx";

const TYPE_TONE = { learn: "indigo", practice: "marigold", project: "jade", review: "coral" };
const LOADING = [
  "Ordering skills by what to learn first",
  "Fitting tasks into your weekly hours",
  "Adding a milestone to every week",
  "Gemini is crafting your week-by-week plan",
];

export default function Roadmap() {
  const { session, data, setData, clear, mark, toggleTask } = useApp();
  const nav = useNavigate();
  const { value: rm, loading, error, retry } = useResource("roadmap", async () => {
    let existing = null;
    try { existing = await api.getRoadmap(session.uid); } catch { /* none yet */ }
    if (existing && existing.role === session.role) return existing;
    return api.createRoadmap(session.uid);
  });
  const [open, setOpen] = useState(new Set());
  const [regen, setRegen] = useState({ busy: false, error: null });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toggleErr, setToggleErr] = useState(null);
  const opened = useRef(false);

  useEffect(() => { if (rm) mark(4, 6); }, [rm, mark]);
  useEffect(() => {
    if (rm && !opened.current) {
      opened.current = true;
      const w = rm.weeks.find((x) => x.tasks.some((t) => !t.done)) || rm.weeks[0];
      setOpen(new Set([w.week]));
    }
  }, [rm]);

  const regenerate = async () => {
    setConfirmOpen(false);
    setRegen({ busy: true, error: null });
    try {
      const fresh = await api.createRoadmap(session.uid);
      opened.current = false;
      setData("roadmap", fresh);
      clear("roadmapOutdated", "dashboard");
      setRegen({ busy: false, error: null });
    } catch (e) {
      setRegen({ busy: false, error: e.message });
    }
  };

  const tick = async (id, done) => {
    setToggleErr(null);
    try { await toggleTask(id, done); } catch (e) { setToggleErr(e.message); }
  };

  if (error) return <ErrorBox message={error} onRetry={retry} />;
  if (regen.busy) return <Loader label="Rebuilding your roadmap" hints={LOADING} />;
  if (loading || !rm) return <Loader label="Building your roadmap" hints={LOADING} />;

  const all = rm.weeks.flatMap((w) => w.tasks);
  const done = all.filter((t) => t.done).length;
  const hours = all.reduce((a, t) => a + t.hours, 0);
  const pct = all.length ? Math.round((100 * done) / all.length) : 0;
  const toggleWeek = (n) => setOpen((s) => { const x = new Set(s); x.has(n) ? x.delete(n) : x.add(n); return x; });

  // Group weeks into 3-week phases for the structured Timeline | Learning Focus | Suggested Activity table
  const phases = [];
  const stepSize = rm.weeks.length >= 6 ? 3 : 2;
  for (let i = 0; i < rm.weeks.length; i += stepSize) {
    const chunk = rm.weeks.slice(i, i + stepSize);
    const startW = chunk[0].week;
    const endW = chunk[chunk.length - 1].week;
    phases.push({
      timeline: startW === endW ? `Week ${startW}` : `Weeks ${startW}–${endW}`,
      focus: chunk[0].focus,
      activity: chunk.map((w) => w.milestone).join(" · "),
    });
  }

  return (
    <div className="animate-fade-up">
      <ConfirmModal
        open={confirmOpen}
        title="Regenerate roadmap?"
        message="Raah will build a fresh week-by-week plan from your latest skills and quiz scores. Your current checked tasks will reset."
        confirmLabel="Regenerate plan"
        variant="accent"
        onConfirm={regenerate}
        onCancel={() => setConfirmOpen(false)}
      />

      <PageHeader
        eyebrow="Step 5 of 7 • Personalised Learning Plan"
        title={`${rm.weeks.length}-week roadmap for ${rm.role}`}
        action={
          !data.roadmapOutdated && (
            <Button variant="ghost" onClick={() => setConfirmOpen(true)}>
              <RefreshCw className="h-4 w-4" /> Regenerate
            </Button>
          )
        }
      >
        {rm.summary}
      </PageHeader>

      {regen.error && <ErrorBox message={regen.error} onRetry={regenerate} />}
      {toggleErr && <ErrorBox message={toggleErr} />}

      {data.roadmapOutdated && (
        <Panel variant="highlight" className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <p className="max-w-xl text-sm">
              <b>Your skills updated!</b> Regenerate this roadmap so upcoming weeks reflect your latest quiz scores.
            </p>
          </div>
          <Button variant="accent" onClick={() => setConfirmOpen(true)}>
            <RefreshCw className="h-4 w-4" /> Regenerate roadmap
          </Button>
        </Panel>
      )}

      <Panel className="mb-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-mute">Overall Completion</p>
            <p className="mt-1 font-display text-3xl font-extrabold text-ink">
              {done} <span className="text-lg font-semibold text-mute">of {all.length} tasks ({pct}%)</span>
            </p>
          </div>
          <div className="flex items-center gap-4 text-sm font-semibold text-mute">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-paper px-3 py-1.5 text-ink">
              <Clock className="h-4 w-4 text-indigo" /> ~{Math.round(hours)} hrs total
            </span>
          </div>
        </div>
        <div className="mt-4"><Bar value={pct} label="Roadmap progress" /></div>
        <div className="mt-4 flex gap-4 text-xs font-semibold text-indigo">
          <button className="hover:underline" onClick={() => setOpen(new Set(rm.weeks.map((w) => w.week)))}>Expand all weeks</button>
          <button className="text-mute hover:text-ink hover:underline" onClick={() => setOpen(new Set())}>Collapse all</button>
        </div>
      </Panel>

      {/* Structured Phase Summary Table (Timeline | Learning Focus | Suggested Activity) */}
      <Panel className="mb-6 overflow-hidden p-0">
        <div className="border-b border-line px-5 py-3">
          <h2 className="text-sm font-bold text-ink">Structured Roadmap Overview</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-zinc-50 text-[11px] font-bold uppercase tracking-wider text-mute">
              <tr>
                <th className="px-5 py-2.5">Timeline</th>
                <th className="px-5 py-2.5">Learning Focus</th>
                <th className="px-5 py-2.5">Suggested Activity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {phases.map((p) => (
                <tr key={p.timeline} className="hover:bg-zinc-50/70">
                  <td className="whitespace-nowrap px-5 py-3 font-mono font-semibold text-indigo">{p.timeline}</td>
                  <td className="px-5 py-3 font-semibold text-ink">{p.focus}</td>
                  <td className="px-5 py-3 text-mute">{p.activity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <ol className="grid gap-3.5">
        {rm.weeks.map((w) => {
          const d = w.tasks.filter((t) => t.done).length;
          const complete = d === w.tasks.length && w.tasks.length > 0;
          const isOpen = open.has(w.week);
          return (
            <li key={w.week} className={`overflow-hidden rounded-2xl border bg-white shadow-xs transition ${complete ? "border-jade/35" : "border-line"}`}>
              <button
                onClick={() => toggleWeek(w.week)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-4 p-5 text-left transition hover:bg-paper/45"
              >
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl font-display text-sm font-extrabold ${
                  complete ? "bg-jade text-white" : "bg-ink text-white"
                }`}>
                  {complete ? <Check className="h-5 w-5" /> : `W${w.week}`}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-lg font-bold text-ink">{w.focus}</span>
                    {complete && <Tag tone="jade">Completed</Tag>}
                  </div>
                  <span className="mt-0.5 block text-xs font-medium text-mute">
                    {d}/{w.tasks.length} tasks done{w.skills.length ? ` • ${w.skills.join(", ")}` : ""}
                  </span>
                </div>
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-paper text-mute">
                  {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-line bg-paper/25 px-5 pb-5">
                  <ul className="divide-y divide-line">
                    {w.tasks.map((t) => (
                      <li key={t.id} className="py-4">
                        <label className="flex cursor-pointer items-start gap-3.5">
                          <input
                            type="checkbox"
                            checked={t.done}
                            onChange={(e) => tick(t.id, e.target.checked)}
                            className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded accent-jade"
                          />
                          <div className="min-w-0 flex-1">
                            <p className={`font-semibold transition ${t.done ? "text-mute line-through" : "text-ink"}`}>
                              {t.title}
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-mute">
                              <Tag tone={TYPE_TONE[t.type]}>{t.type}</Tag>
                              <span className="inline-flex items-center gap-1 font-medium text-ink-soft">
                                <Clock className="h-3.5 w-3.5" /> {t.hours}h
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 border border-line/70">
                                <BookOpen className="h-3 w-3 text-indigo" /> {t.resource}
                              </span>
                            </div>
                            <p className="mt-1.5 text-sm text-mute">{t.why}</p>
                          </div>
                        </label>
                      </li>
                    ))}
                  </ul>
                  <div className={`mt-3 flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold ${
                    complete ? "bg-jade/12 text-jade" : "bg-marigold/15 text-ink"
                  }`}>
                    <FlagIcon className="h-4 w-4 shrink-0" />
                    <span>Week {w.week} Milestone: {w.milestone}</span>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={() => nav("/projects")}>
          See portfolio projects <ArrowRight className="h-4 w-4" />
        </Button>
        <Button variant="ghost" onClick={() => nav("/progress")}>Open progress tracker</Button>
      </div>
    </div>
  );
}
