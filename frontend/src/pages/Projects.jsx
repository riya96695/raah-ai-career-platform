import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock, FolderGit2, MessageSquareCode, Sparkles } from "lucide-react";
import { api } from "../api";
import { useApp, useResource } from "../state.jsx";
import { Button, ErrorBox, Loader, PageHeader, Panel, Tag } from "../components/ui.jsx";

const TONE = { beginner: "jade", intermediate: "marigold", advanced: "coral" };

export default function Projects() {
  const { session, mark } = useApp();
  const nav = useNavigate();
  const { value, loading, error, retry } = useResource("projects", () => api.projects(session.uid));
  useEffect(() => { if (value) mark(5); }, [value, mark]);

  if (error) return <ErrorBox message={error} onRetry={retry} />;
  if (loading || !value) return <Loader label="Finding projects for your portfolio" hints={["Checking your weakest skills", "Matching projects to your level", "Ordering from starter to capstone", "Gemini is crafting project blueprints"]} />;

  return (
    <div className="animate-fade-up">
      <PageHeader eyebrow="Step 6 of 7 • Portfolio Builder" title="Practical projects to build">
        Ordered from starter to capstone. Each project targets a gap in your profile so your GitHub proves real job readiness.
      </PageHeader>

      <ol className="grid gap-5">
        {value.projects.map((p, i) => (
          <li key={p.title}>
            <Panel className="transition-all duration-200 hover:shadow-lg">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-ink to-indigo font-display text-base font-extrabold text-white shadow-xs">
                    {i + 1}
                  </span>
                  <div>
                    <h2 className="text-xl font-extrabold text-ink md:text-2xl">{p.title}</h2>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <Tag tone={TONE[p.difficulty]}>{p.difficulty}</Tag>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-mute">
                        <Clock className="h-3.5 w-3.5" /> ~{p.estimated_hours} hours
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => nav(`/chat?prompt=${encodeURIComponent(`Help me plan and start building the project "${p.title}" step by step.`)}`)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper/60 px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-ink hover:bg-white"
                >
                  <MessageSquareCode className="h-3.5 w-3.5 text-indigo" /> Ask AI Mentor how to build
                </button>
              </div>

              <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">{p.description}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                {p.skills_practised.map((s) => (
                  <Tag key={s} tone="mist">
                    <FolderGit2 className="h-3 w-3 text-indigo" /> {s}
                  </Tag>
                ))}
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-line/80 bg-paper/45 p-4">
                  <h3 className="mb-2.5 font-display text-sm font-bold uppercase tracking-wider text-ink">
                    Deliverables
                  </h3>
                  <ul className="grid gap-2">
                    {p.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2 text-sm text-ink-soft">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-jade" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-marigold/35 bg-gradient-to-br from-marigold/15 to-amber-50/60 p-4">
                  <h3 className="mb-1.5 flex items-center gap-1.5 font-display text-sm font-bold uppercase tracking-wider text-amber-900">
                    <Sparkles className="h-4 w-4 text-marigold" /> Stretch Goal
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-soft">{p.stretch_goal}</p>
                </div>
              </div>
            </Panel>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={() => nav("/progress")}>
          Track my progress <ArrowRight className="h-4 w-4" />
        </Button>
        <Button variant="ghost" onClick={() => nav("/roadmap")}>Back to roadmap</Button>
      </div>
    </div>
  );
}
