import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowRight, CheckCircle2, Flame, RotateCcw } from "lucide-react";
import { Legend, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from "recharts";
import { api } from "../api";
import { useApp, useResource } from "../state.jsx";
import { Button, ErrorBox, Loader, PageHeader, Panel, RingProgress, Tag } from "../components/ui.jsx";

const LV = ["None", "Beginner", "Intermediate", "Advanced"];

function Levels({ current, required }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex w-36 gap-1.5" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={`h-2.5 flex-1 rounded-full transition-all ${
              n <= current ? (current >= required ? "bg-jade" : "bg-coral") : "bg-mist"
            } ${n === required ? "ring-2 ring-marigold ring-offset-1" : ""}`}
          />
        ))}
      </div>
    </div>
  );
}

export default function Gap() {
  const { session, data, mark, clear } = useApp();
  const nav = useNavigate();
  const { value: gap, loading, error, retry } = useResource("gap", () => api.gap(session.uid));
  useEffect(() => { if (gap) mark(3); }, [gap, mark]);

  if (error) return <ErrorBox message={error} onRetry={retry} />;
  if (loading || !gap) return <Loader label="Mapping your skill gaps" hints={["Listing what an entry-level hire needs", "Comparing it with your quiz results", "Ranking gaps by hiring impact", "Gemini is still thinking, just a moment"]} />;

  const chart = gap.skills.map((s) => ({ skill: s.skill, Required: s.required_score, You: s.current_score }));
  const gaps = gap.skills.filter((s) => s.status === "gap");
  const ready = gap.skills.filter((s) => s.status === "ready");

  return (
    <div className="animate-fade-up">
      <PageHeader eyebrow="Step 4 of 7 • AI Skill Gap Analysis" title={`Your skill gap for ${gap.role}`}>
        The marigold ring marks the target entry-level benchmark. Gaps are ranked by how strongly they improve your readiness.
      </PageHeader>

      <Panel variant="hero" className="mb-6 flex flex-wrap items-center gap-7">
        <RingProgress percent={gap.readiness_percent} size={142} stroke={12} label="Role Ready" dark />
        <div className="min-w-64 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/12 px-3 py-0.5 text-xs font-semibold text-marigold">
              {ready.length} Ready • {gaps.length} To Build
            </span>
            {data.quizResult && (
              <span className="rounded-full bg-white/10 px-3 py-0.5 text-xs font-medium text-white/80">
                Quiz Score: {data.quizResult.score_percent}%
              </span>
            )}
          </div>
          <h2 className="mt-2.5 text-2xl font-extrabold text-white">
            You are {gap.readiness_percent}% ready for {gap.role}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-white/80">{gap.summary}</p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-marigold px-3.5 py-2 text-xs font-bold text-ink shadow-xs">
            <Flame className="h-4 w-4" /> Priority focus: {gap.biggest_gap}
          </div>
        </div>
      </Panel>

      {/* Structured Skill Gap Summary (Example 2 style) */}
      <div className="mb-6 grid gap-3.5 sm:grid-cols-2">
        <Panel className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-jade">Existing Skills</p>
          <p className="mt-1.5 text-sm font-semibold text-ink">
            {ready.length > 0 ? ready.map((s) => s.skill).join(", ") : "Foundational basics"}
          </p>
        </Panel>
        <Panel className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-coral">Skills to Develop</p>
          <p className="mt-1.5 text-sm font-semibold text-ink">
            {gaps.length > 0 ? gaps.map((s) => s.skill).join(", ") : "None — all core benchmarks met"}
          </p>
        </Panel>
        <Panel className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Identified Gap</p>
          <p className="mt-1.5 text-sm font-semibold text-ink">{gap.biggest_gap}</p>
        </Panel>
        <Panel className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-indigo">Recommended Next Step</p>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{gap.summary}</p>
        </Panel>
      </div>

      <Panel className="mb-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-ink">Required Level vs Your Current Level</h2>
            <p className="text-xs text-mute">Scale: 0 = None, 1 = Beginner, 2 = Intermediate, 3 = Advanced</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={340}>
          <RadarChart data={chart}>
            <PolarGrid stroke="#d8dff0" />
            <PolarAngleAxis dataKey="skill" tick={{ fontSize: 12, fontWeight: 600, fill: "#12193d" }} />
            <PolarRadiusAxis domain={[0, 3]} tickCount={4} tick={false} axisLine={false} />
            <Tooltip
              formatter={(val, name) => [LV[val] ?? val, name]}
              contentStyle={{ borderRadius: "12px", border: "1px solid #e1e6f2", fontSize: "13px" }}
            />
            <Radar name="Required" dataKey="Required" stroke="#d99700" strokeWidth={2} fill="#ffb200" fillOpacity={0.22} />
            <Radar name="You" dataKey="You" stroke="#0d8a63" strokeWidth={2.5} fill="#0d8a63" fillOpacity={0.32} />
            <Legend />
          </RadarChart>
        </ResponsiveContainer>
      </Panel>

      <Panel className="mb-6">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-coral/12 text-coral">
            <AlertTriangle className="h-4 w-4" />
          </span>
          <h2 className="text-lg font-bold text-ink">Skills to build ({gaps.length})</h2>
        </div>

        {gaps.length === 0 ? (
          <p className="rounded-xl bg-jade/8 p-4 text-sm font-medium text-jade">
            No gaps found! You already meet the entry benchmark for every listed skill.
          </p>
        ) : (
          <div className="grid gap-3">
            {gaps.map((s) => (
              <div key={s.skill} className="rounded-xl border border-line/80 bg-paper/45 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="font-display font-bold text-ink">{s.skill}</span>
                    {s.importance === "high" && <Tag tone="coral">High priority</Tag>}
                    {s.importance === "medium" && <Tag tone="marigold">Medium</Tag>}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-mute">
                      {LV[s.current_score]} → <span className="text-ink">{LV[s.required_score]}</span>
                    </span>
                    <Levels current={s.current_score} required={s.required_score} />
                  </div>
                </div>
                <p className="mt-2 text-sm text-mute">{s.evidence}</p>
              </div>
            ))}
          </div>
        )}
      </Panel>

      {ready.length > 0 && (
        <Panel className="mb-6">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-jade/12 text-jade">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <h2 className="text-lg font-bold text-ink">Skills you already meet ({ready.length})</h2>
          </div>
          <div className="grid gap-3">
            {ready.map((s) => (
              <div key={s.skill} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-jade/25 bg-jade/5 p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-display font-bold text-ink">{s.skill}</p>
                  <p className="mt-0.5 text-sm text-mute">{s.evidence}</p>
                </div>
                <Levels current={s.current_score} required={s.required_score} />
              </div>
            ))}
          </div>
        </Panel>
      )}

      <div className="flex flex-wrap gap-3">
        <Button onClick={() => nav("/roadmap")}>
          Build my roadmap <ArrowRight className="h-4 w-4" />
        </Button>
        <Button variant="ghost" onClick={() => nav("/projects")}>See project ideas</Button>
        <Button variant="ghost" onClick={() => { clear("quizResult"); nav("/quiz"); }}>
          <RotateCcw className="h-4 w-4" /> Retake quiz
        </Button>
      </div>
    </div>
  );
}
