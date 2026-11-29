import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Award, CheckCircle2, Compass, Sparkles } from "lucide-react";
import { api } from "../api";
import { useApp, useResource } from "../state.jsx";
import { Bar, Button, ErrorBox, Loader, PageHeader, Panel, Tag } from "../components/ui.jsx";

export default function Careers() {
  const nav = useNavigate();
  const { session, chooseRole, mark } = useApp();
  const { value, loading, error, retry } = useResource("careers", () => api.careers(session.uid));
  const [saving, setSaving] = useState(null);
  const [pickErr, setPickErr] = useState(null);

  const pick = async (role) => {
    setSaving(role);
    setPickErr(null);
    try {
      await api.select(session.uid, role);
      chooseRole(role);
      mark(1);
      nav("/quiz");
    } catch (e) {
      setPickErr(e.message);
      setSaving(null);
    }
  };

  if (error) return <ErrorBox message={error} onRetry={retry} />;
  if (loading || !value) return <Loader label="Finding careers that fit you" />;

  const paths = [...value.paths].sort((a, b) => b.fit_percent - a.fit_percent);

  return (
    <div className="animate-fade-up">
      <PageHeader eyebrow="Step 2 of 7 • Career Exploration" title="Three paths tailored for you">
        Compare your fit score, rationale, and core skills, then choose one role to assess and plan. You can switch anytime.
      </PageHeader>

      {pickErr && <ErrorBox message={pickErr} />}

      <Panel variant="highlight" className="mb-6 flex items-start gap-3.5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-marigold text-ink shadow-xs">
          <Sparkles className="h-5 w-5" />
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-900">Suggested Action</p>
          <p className="mt-0.5 text-[14px] font-medium text-ink">{value.suggested_action}</p>
        </div>
      </Panel>

      <div className="grid gap-5">
        {paths.map((p, i) => {
          const chosen = session.role === p.role;
          const best = i === 0;
          return (
            <Panel
              key={p.role}
              variant={best ? "elevated" : "default"}
              className={`relative overflow-hidden transition-all duration-200 hover:shadow-lg ${
                chosen ? "ring-2 ring-ink" : best ? "border-jade/40" : ""
              }`}
            >
              {best && (
                <div className="absolute top-0 right-0 rounded-bl-2xl bg-jade px-4 py-1 text-xs font-bold text-white">
                  #1 Best Match
                </div>
              )}

              <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink/8 text-ink">
                      <Compass className="h-4.5 w-4.5" />
                    </span>
                    <h2 className="text-2xl font-extrabold text-ink">{p.role}</h2>
                    {best && <Tag tone="jade"><Award className="h-3 w-3" /> Best fit</Tag>}
                    {chosen && <Tag tone="marigold"><CheckCircle2 className="h-3 w-3" /> Selected</Tag>}
                  </div>

                  <div className="mt-4 flex items-center gap-4">
                    <span className="font-display text-3xl font-extrabold text-ink">{p.fit_percent}%</span>
                    <div className="max-w-xs flex-1">
                      <Bar value={p.fit_percent} tone={best ? "jade" : "ink"} label={`${p.role} fit`} />
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-mute">{p.reason}</p>

                  <div className="mt-3">
                    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-mute">Recommended Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {p.key_skills.map((s) => <Tag key={s} tone="mist">{s}</Tag>)}
                    </div>
                  </div>

                  <div className="mt-3.5 rounded-xl bg-paper/80 px-3.5 py-2.5 text-xs">
                    <span className="font-bold text-ink">Suggested Next Step:</span>{" "}
                    <span className="text-ink-soft">{p.next_step}</span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-stretch md:items-end">
                  <Button
                    variant={best || chosen ? "primary" : "ghost"}
                    onClick={() => pick(p.role)}
                    disabled={!!saving}
                    className="w-full md:w-auto"
                  >
                    {saving === p.role ? "Saving..." : chosen ? "Continue with path" : "Choose this path"}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}
