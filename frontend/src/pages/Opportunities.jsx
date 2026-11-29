import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase, Calendar, Check, Copy, ExternalLink, MapPin, Sparkles, Trophy, X } from "lucide-react";
import { api } from "../api";
import { useApp } from "../state.jsx";
import { Bar, Button, ErrorBox, Loader, PageHeader, Panel, Tag } from "../components/ui.jsx";

export default function Opportunities() {
  const { session } = useApp();
  const nav = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const [filter, setFilter] = useState("all");
  const [draft, setDraft] = useState(null);
  const [draftBusy, setDraftBusy] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api.opportunities(session.uid)
      .then(setData)
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  }, [session.uid]);

  const generateCover = async (op) => {
    setDraftBusy(op.id);
    setErr(null);
    setCopied(false);
    try {
      const res = await api.opportunityCover(session.uid, op.id);
      setDraft({ opp: op, ...res });
    } catch (e) {
      setErr(e.message);
    } finally {
      setDraftBusy(null);
    }
  };

  const copyNote = () => {
    if (!draft) return;
    navigator.clipboard?.writeText(`${draft.subject}\n\n${draft.cover_note}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <Loader label="Scanning internships & hackathons" hints={["Matching listings against your verified skills", "Ranking by role fit and readiness"]} />;

  const list = (data?.opportunities || []).filter((o) => filter === "all" || o.kind === filter);

  return (
    <div className="animate-fade-up">
      <PageHeader eyebrow="Assisted Apply • Real-World Radar" title="Opportunity Radar">
        Live internships and hackathons matched against your Raah skills. Generate an AI cover note and apply directly on the official portal.
      </PageHeader>

      {err && <ErrorBox message={err} />}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-line bg-white p-1 shadow-2xs">
          {[
            ["all", "All Opportunities"],
            ["hackathon", "Hackathons"],
            ["internship", "Internships"],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                filter === id ? "bg-ink text-white" : "text-mute hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-xs font-semibold text-mute">Showing {list.length} matched opportunities</span>
      </div>

      {/* Cover Note Modal */}
      {draft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs" role="dialog" aria-modal="true">
          <Panel variant="elevated" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
              <div>
                <Tag tone="jade">AI Assisted Application Draft</Tag>
                <h2 className="mt-2 text-xl font-extrabold text-ink">{draft.opp.title}</h2>
                <p className="text-xs text-mute">{draft.opp.org}</p>
              </div>
              <button onClick={() => setDraft(null)} className="rounded-lg p-1.5 text-mute hover:bg-mist hover:text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="rounded-xl bg-paper p-3.5 text-sm">
                <span className="text-xs font-bold uppercase text-mute">Subject Line</span>
                <p className="mt-0.5 font-semibold text-ink">{draft.subject}</p>
              </div>

              <div>
                <span className="text-xs font-bold uppercase text-mute">Tailored Cover Note</span>
                <pre className="mt-1.5 whitespace-pre-wrap rounded-2xl border border-line bg-white p-4 font-sans text-sm leading-relaxed text-ink">
                  {draft.cover_note}
                </pre>
              </div>

              <div className="rounded-xl border border-marigold/35 bg-marigold/12 p-4 text-xs">
                <p className="font-bold text-amber-900">Prep tip before clicking Apply:</p>
                <p className="mt-1 text-ink-soft">{draft.prep_tip}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Button variant="ghost" onClick={copyNote}>
                  {copied ? <Check className="h-4 w-4 text-jade" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Copied to clipboard!" : "Copy Cover Note"}
                </Button>
                <a
                  href={draft.opp.apply_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-soft"
                >
                  Open Official Portal <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>
          </Panel>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {list.map((op) => (
          <Panel key={op.id} className="flex flex-col transition hover:shadow-lg">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Tag tone={op.kind === "hackathon" ? "marigold" : "indigo"}>
                  {op.kind === "hackathon" ? <Trophy className="h-3 w-3" /> : <Briefcase className="h-3 w-3" />}
                  {op.kind}
                </Tag>
                {op.role_match && <Tag tone="jade">Target Role Match</Tag>}
              </div>
              <span className="font-display text-lg font-extrabold text-ink">{op.match_percent}% ready</span>
            </div>

            <h2 className="mt-3 text-xl font-extrabold text-ink">{op.title}</h2>
            <p className="text-xs font-semibold text-indigo">{op.org} · {op.stipend_or_prize}</p>

            <div className="mt-2.5 flex flex-wrap gap-3 text-xs text-mute">
              <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {op.location}</span>
              <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Deadline: {op.deadline}</span>
            </div>

            <p className="mt-3 text-sm text-ink-soft">{op.summary}</p>

            <div className="mt-3"><Bar value={op.match_percent} tone={op.match_percent >= 70 ? "jade" : "marigold"} label={op.title} /></div>

            <div className="mt-4 space-y-2">
              {op.matched_skills.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-jade">You have:</span>
                  {op.matched_skills.map((s) => <Tag key={s} tone="jade">{s}</Tag>)}
                </div>
              )}
              {op.missing_skills.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-coral">Missing:</span>
                  {op.missing_skills.map((s) => <Tag key={s} tone="coral">{s}</Tag>)}
                </div>
              )}
            </div>

            <div className="flex-1" />

            <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-line pt-4">
              <Button onClick={() => generateCover(op)} disabled={draftBusy === op.id} className="flex-1 px-4 py-2 text-xs">
                <Sparkles className="h-3.5 w-3.5 text-marigold" />
                {draftBusy === op.id ? "Drafting note..." : "Draft AI Cover Note"}
              </Button>
              {op.missing_skills.length > 0 && (
                <Button variant="ghost" className="px-3 py-2 text-xs" onClick={() => nav("/roadmap")}>
                  Close gaps →
                </Button>
              )}
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
