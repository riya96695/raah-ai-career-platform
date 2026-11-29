import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Lock, RotateCcw } from "lucide-react";
import { STEPS, useApp } from "../state.jsx";
import { Bar, PageHeader, Panel, Tag } from "../components/ui.jsx";

export default function Setup() {
  const { session } = useApp();
  const completed = session.done.filter(Boolean).length;
  const pct = Math.round((completed / STEPS.length) * 100);

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Career Setup Flow"
        title="Guided 7-Step Setup"
        action={
          <Link
            to="/home"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-zinc-50"
          >
            Back to Overview
          </Link>
        }
      >
        Complete or revisit any stage of your career onboarding. Once your roadmap is generated, your main workspace automatically stays uncluttered.
      </PageHeader>

      <Panel className="mb-5 p-4">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-semibold text-ink">Setup Progress</span>
          <span className="font-mono text-xs font-semibold text-mute">{completed}/{STEPS.length} completed ({pct}%)</span>
        </div>
        <Bar value={pct} label="Setup progress" />
      </Panel>

      <Panel className="overflow-hidden p-0">
        <div className="divide-y divide-line">
          {STEPS.map((s, k) => {
            const open = k <= session.maxStep;
            const done = !!session.done[k];
            const isNext = !done && open;
            return (
              <div key={s.path} className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 ${!open ? "opacity-55" : ""}`}>
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                    done ? "bg-emerald-600 text-white" : open ? "bg-ink text-white" : "bg-zinc-100 text-zinc-500"
                  }`}>
                    {done ? <CheckCircle2 className="h-4 w-4" /> : k + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-bold text-ink">{s.label}</h2>
                      <Tag tone={done ? "jade" : isNext ? "indigo" : "mist"}>
                        {done ? "Saved" : isNext ? "Next step" : open ? "Available" : "Locked"}
                      </Tag>
                    </div>
                    <p className="mt-0.5 text-xs text-mute">{s.hint}</p>
                  </div>
                </div>

                {open ? (
                  <Link
                    to={s.path}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                      done
                        ? "border border-line bg-white text-ink hover:bg-zinc-50"
                        : "bg-ink text-white hover:bg-zinc-800"
                    }`}
                  >
                    {done ? <><RotateCcw className="h-3 w-3" /> Revisit</> : <>Start <ArrowRight className="h-3.5 w-3.5" /></>}
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-mute">
                    <Lock className="h-3.5 w-3.5" /> Complete previous step
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
