import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, Keyboard, RotateCcw, Sparkles } from "lucide-react";
import { api } from "../api";
import { useApp, useResource } from "../state.jsx";
import { Bar, Button, ErrorBox, Loader, PageHeader, Panel, RingProgress, Tag } from "../components/ui.jsx";

const LEVEL_TONE = { beginner: "coral", intermediate: "marigold", advanced: "jade" };
const LEVEL_PCT = { beginner: 35, intermediate: 68, advanced: 95 };

function Result({ result, onRetake }) {
  const nav = useNavigate();
  const skills = Object.entries(result.skills);
  return (
    <div className="animate-fade-up">
      <PageHeader eyebrow="Assessment Complete" title={`You scored ${result.score_percent}%`}>
        Here is your verified baseline across each skill. Next, Raah maps this against entry-level industry benchmarks.
      </PageHeader>

      <Panel variant="hero" className="mb-6 flex flex-wrap items-center gap-6">
        <RingProgress percent={result.score_percent} size={132} stroke={12} label="Quiz score" dark />
        <div className="min-w-60 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-marigold">Diagnostic Summary</p>
          <h2 className="mt-1 text-2xl font-bold text-white">Skill breakdown across {skills.length} areas</h2>
          <p className="mt-2 text-sm text-white/75">
            Your answers are saved and used to compute your readiness score, priority gaps, and week-by-week roadmap.
          </p>
        </div>
      </Panel>

      <Panel className="mb-6">
        <h3 className="mb-4 text-lg font-bold text-ink">Per-Skill Performance</h3>
        <div className="grid gap-4">
          {skills.map(([skill, s]) => {
            const pct = s.total ? Math.round((100 * s.correct) / s.total) : LEVEL_PCT[s.level] || 50;
            return (
              <div key={skill} className="rounded-xl border border-line/80 bg-paper/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display font-bold text-ink">{skill}</span>
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-medium text-mute">{s.correct} of {s.total} correct</span>
                    <Tag tone={LEVEL_TONE[s.level]}>{s.level}</Tag>
                  </div>
                </div>
                <div className="mt-2.5">
                  <Bar value={pct} tone={s.level === "advanced" ? "jade" : s.level === "intermediate" ? "marigold" : "ink"} label={skill} />
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <div className="flex flex-wrap gap-3">
        <Button onClick={() => nav("/gap")}>
          See my skill gap <ArrowRight className="h-4 w-4" />
        </Button>
        <Button variant="ghost" onClick={onRetake}>
          <RotateCcw className="h-4 w-4" /> Retake quiz
        </Button>
      </div>
    </div>
  );
}

export default function Quiz() {
  const { session, data, clear, finishQuiz, mark } = useApp();
  const { value: quiz, loading, error, retry } = useResource("quiz", () => api.startAssessment(session.uid), !!session.role);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState({});
  const [sub, setSub] = useState({ busy: false, error: null });

  useEffect(() => {
    if (!quiz || data.quizResult) return;
    const q = quiz.questions[i];
    const onKey = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
      const k = +e.key;
      if (k >= 1 && k <= q.options.length) setAns((a) => ({ ...a, [q.id]: k - 1 }));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [quiz, i, data.quizResult]);

  if (error) return <ErrorBox message={error} onRetry={retry} />;
  if (loading || !quiz) return <Loader label="Preparing your skills quiz" hints={["Picking core skills for your target role", "Matching difficulty to your level", "Writing diagnostic questions", "Gemini is still thinking, just a moment"]} />;
  if (sub.busy) return <Loader label="Scoring your answers" hints={["Checking each answer", "Calculating your level in every skill"]} />;
  if (data.quizResult) return <Result result={data.quizResult} onRetake={() => { clear("quizResult"); setAns({}); setI(0); }} />;

  const q = quiz.questions[i];
  const n = quiz.questions.length;
  const answered = Object.keys(ans).length;

  const submit = async () => {
    setSub({ busy: true, error: null });
    try {
      const r = await api.submit({ assessment_id: quiz.assessment_id, answers: ans });
      finishQuiz(r);
      mark(2, 5);
      setSub({ busy: false, error: null });
    } catch (e) {
      setSub({ busy: false, error: e.message });
    }
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Step 3 of 7 • Skill Assessment"
        title="Skills diagnostic quiz"
        action={
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-mute shadow-xs">
            <Keyboard className="h-3.5 w-3.5 text-indigo" /> Tip: Press keys 1–4
          </span>
        }
      >
        {n} role-specific questions for <b className="text-ink">{quiz.role}</b>. Answer honestly for the most accurate roadmap.
      </PageHeader>

      {sub.error && <ErrorBox message={sub.error} onRetry={submit} />}

      <Panel variant="elevated">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="flex items-center gap-2">
            <Tag tone="indigo">{q.skill}</Tag>
            <Tag tone={q.difficulty === "hard" ? "coral" : q.difficulty === "medium" ? "marigold" : "jade"}>{q.difficulty}</Tag>
          </span>
          <span className="font-semibold text-mute">Question {i + 1} of {n}</span>
        </div>

        <div className="mb-6 flex gap-1.5" aria-hidden="true">
          {quiz.questions.map((x, k) => (
            <button
              key={x.id}
              type="button"
              onClick={() => setI(k)}
              className={`h-2 flex-1 rounded-full transition-all ${
                k === i ? "bg-marigold scale-y-125" : ans[x.id] !== undefined ? "bg-jade" : "bg-mist hover:bg-line"
              }`}
              title={`Question ${k + 1}`}
            />
          ))}
        </div>

        <h2 className="mb-6 text-xl font-bold leading-snug text-ink md:text-2xl">{q.question}</h2>

        <div className="grid gap-3" role="radiogroup" aria-label="Answer options">
          {q.options.map((o, k) => {
            const on = ans[q.id] === k;
            return (
              <button
                key={k}
                role="radio"
                aria-checked={on}
                onClick={() => setAns({ ...ans, [q.id]: k })}
                className={`group flex items-center gap-4 rounded-2xl border px-4 py-3.5 text-left transition-all ${
                  on
                    ? "border-ink bg-gradient-to-r from-ink to-ink-soft text-white shadow-md shadow-ink/15"
                    : "border-line bg-paper/35 hover:border-ink/40 hover:bg-white"
                }`}
              >
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl text-sm font-bold transition ${
                    on ? "bg-marigold text-ink" : "bg-white text-ink shadow-xs group-hover:bg-mist"
                  }`}
                >
                  {k + 1}
                </span>
                <span className="flex-1 text-[15px] font-medium">{o}</span>
                {on && <CheckCircle2 className="h-5 w-5 shrink-0 text-marigold" />}
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <Button variant="ghost" disabled={i === 0} onClick={() => setI(i - 1)}>
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
          {i === n - 1 ? (
            <Button variant="accent" disabled={answered < n} onClick={submit}>
              <Sparkles className="h-4 w-4" />
              {answered < n ? `${n - answered} left to answer` : "Submit answers"}
            </Button>
          ) : (
            <Button disabled={ans[q.id] === undefined} onClick={() => setI(i + 1)}>
              Next question <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </Panel>
    </div>
  );
}
