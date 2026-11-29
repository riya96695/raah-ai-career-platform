import { Link, useNavigate } from "react-router-dom";
import { Calendar, Clock, Compass, Edit3, GraduationCap, Languages, LogOut, Target } from "lucide-react";
import { useApp } from "../state.jsx";
import { Button, PageHeader, Panel, Tag } from "../components/ui.jsx";

const LEVEL = { zero: "Fresh start", some: "Some basics", skilled: "Has skills" };

export default function Account() {
  const { account, session, logout } = useApp();
  const nav = useNavigate();
  const p = account.profile || {};
  const rows = [
    [GraduationCap, "Education", p.education],
    [Calendar, "Year", p.year],
    [Target, "Starting level", LEVEL[p.starting_level]],
    [Clock, "Study time", p.hours_per_week && `${p.hours_per_week} hours / week`],
    [Calendar, "Target timeline", p.timeline_weeks && `${p.timeline_weeks} weeks`],
    [Languages, "Language", p.language === "hinglish" ? "Hinglish" : "English"],
    [Compass, "Career goal", p.career_goal],
    [Target, "Selected role", session.role || "Not chosen yet"],
  ];

  return (
    <div className="animate-fade-up">
      <PageHeader eyebrow="Student Account" title="My profile">
        Your profile powers every career suggestion, quiz, and roadmap. Edit anytime to recalibrate.
      </PageHeader>

      <Panel variant="hero" className="mb-6 flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-5">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-marigold font-display text-2xl font-extrabold text-ink shadow-md">
            {account.name?.[0]?.toUpperCase() || "S"}
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-extrabold text-white">{account.name}</h2>
            <p className="truncate text-sm text-white/75">{account.email}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {session.role && <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold text-marigold">{session.role}</span>}
              <span className="rounded-full bg-white/10 px-3 py-0.5 text-xs font-medium text-white/80">
                {p.language === "hinglish" ? "Hinglish mode" : "English mode"}
              </span>
            </div>
          </div>
        </div>

        <Link
          to="/profile"
          className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-ink shadow-xs transition hover:bg-marigold"
        >
          <Edit3 className="h-4 w-4" /> Edit profile
        </Link>
      </Panel>

      <Panel className="mb-6">
        <h3 className="mb-4 text-lg font-bold text-ink">Profile Overview</h3>
        <dl className="grid gap-4 sm:grid-cols-2">
          {rows.map(([Icon, k, v]) => (
            <div key={k} className="flex items-start gap-3 rounded-xl border border-line/70 bg-paper/45 p-3.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-indigo shadow-2xs">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <dt className="text-xs font-medium text-mute">{k}</dt>
                <dd className="mt-0.5 text-sm font-bold text-ink">{v || "-"}</dd>
              </div>
            </div>
          ))}
        </dl>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {[["Skills", p.skills, "indigo"], ["Interests", p.interests, "marigold"]].map(([k, list, tone]) => (
            <div key={k} className="rounded-xl border border-line/70 bg-paper/35 p-4">
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-mute">{k}</p>
              {list?.length > 0 ? (
                <div className="flex flex-wrap gap-2">{list.map((s) => <Tag key={s} tone={tone}>{s}</Tag>)}</div>
              ) : (
                <p className="text-sm text-mute">None added yet</p>
              )}
            </div>
          ))}
        </div>
      </Panel>

      <Button variant="ghost" onClick={() => { logout(); nav("/login"); }}>
        <LogOut className="h-4 w-4 text-coral" /> Log out
      </Button>
    </div>
  );
}
