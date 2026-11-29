import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, ExternalLink, MessageSquareCode, Newspaper, RefreshCw, Sparkles } from "lucide-react";
import { api } from "../api";
import { useApp } from "../state.jsx";
import { Button, ErrorBox, Loader, PageHeader, Panel, Tag } from "../components/ui.jsx";

export default function Digest() {
  const { session } = useApp();
  const nav = useNavigate();
  const [digest, setDigest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  const load = () => {
    setLoading(true);
    setErr(null);
    api.digest(session.uid)
      .then(setDigest)
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [session.uid]);

  if (loading) return <Loader label="Curating your Daily Tech Digest" hints={["Checking official RSS feeds & release notes", "Filtering breaking changes for your role", "Mapping updates to your roadmap"]} />;

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Personalised Tech News & Breaking Alerts"
        title="Daily Tech Digest"
        action={
          <Button variant="ghost" onClick={load}>
            <RefreshCw className="h-4 w-4" /> Refresh feed
          </Button>
        }
      >
        Curated updates for <b className="text-ink">{digest?.role_focus || session.role || "your path"}</b>. Breaking changes &amp; old-tutorial deprecations are flagged so you don&apos;t waste hours debugging outdated commands.
      </PageHeader>

      {err && <ErrorBox message={err} onRetry={load} />}

      <div className="grid gap-5">
        {(digest?.items || []).map((item) => (
          <Panel
            key={item.title}
            variant={item.is_breaking_change ? "highlight" : "default"}
            className="transition hover:shadow-lg"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Tag tone="indigo"><Newspaper className="h-3 w-3" /> {item.source}</Tag>
                {item.is_breaking_change && (
                  <Tag tone="coral">
                    <AlertTriangle className="h-3 w-3" /> Breaking Change / Deprecation Alert
                  </Tag>
                )}
                <Tag tone="jade">Affects: {item.affected_skill}</Tag>
              </div>
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo hover:underline"
              >
                Source <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <h2 className="mt-3 text-xl font-extrabold text-ink">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{item.summary}</p>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-line/80 bg-white/85 p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-mute">Why it matters at your level</p>
                <p className="mt-1 text-sm text-ink">{item.why_it_matters}</p>
              </div>
              <div className="rounded-xl border border-jade/25 bg-jade/8 p-3.5">
                <p className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-jade">
                  <Sparkles className="h-3.5 w-3.5" /> Roadmap Action
                </p>
                <p className="mt-1 text-sm font-medium text-ink">{item.action_for_roadmap}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <Button
                variant="ghost"
                className="px-4 py-2 text-xs"
                onClick={() => nav(`/chat?prompt=${encodeURIComponent(`Explain this update in simple words and how it affects my roadmap: ${item.title}`)}`)}
              >
                <MessageSquareCode className="h-3.5 w-3.5 text-indigo" /> Ask AI Mentor about this
              </Button>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
