import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Bot, Send, Sparkles, Trash2, User } from "lucide-react";
import { api } from "../api";
import { useApp } from "../state.jsx";
import { ConfirmModal, ErrorBox, PageHeader, Panel } from "../components/ui.jsx";

const PROMPT_GROUPS = [
  { label: "This Week", text: "What should I focus on learning this week?" },
  { label: "Concept Help", text: "Explain a tricky concept from my roadmap in simple words" },
  { label: "Mock Interview", text: "Ask me 3 technical interview questions for my target role and evaluate my answers" },
  { label: "Resume & Internships", text: "How do I prepare for internships and present my projects on my resume?" },
];

function FormattedText({ text }) {
  const lines = String(text || "").split("\n");
  return (
    <div className="space-y-1.5 text-[15px] leading-relaxed">
      {lines.map((line, idx) => {
        const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((seg, j) => {
          if (seg.startsWith("**") && seg.endsWith("**")) return <strong key={j}>{seg.slice(2, -2)}</strong>;
          if (seg.startsWith("`") && seg.endsWith("`")) return <code key={j} className="rounded bg-black/10 px-1.5 py-0.5 font-mono text-xs">{seg.slice(1, -1)}</code>;
          return seg;
        });
        return <p key={idx} className={line.trim() === "" ? "h-1.5" : ""}>{parts}</p>;
      })}
    </div>
  );
}

export default function Chat() {
  const { session } = useApp();
  const [params, setParams] = useSearchParams();
  const [msgs, setMsgs] = useState(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [err, setErr] = useState(null);
  const end = useRef(null);

  useEffect(() => {
    const prefill = params.get("prompt");
    if (prefill) {
      setText(prefill);
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  useEffect(() => {
    api.chatHistory(session.uid).then((r) => setMsgs(r.messages)).catch((e) => { setMsgs([]); setErr(e.message); });
  }, [session.uid]);

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, sending]);

  const send = async (m) => {
    m = (m ?? text).trim();
    if (!m || sending) return;
    setText("");
    setErr(null);
    setSending(true);
    setMsgs((x) => [...(x || []), { id: "tmp" + Date.now(), role: "user", content: m }]);
    try {
      const r = await api.chatSend(session.uid, m);
      setMsgs((x) => [...x, r.reply]);
    } catch (e) {
      setErr(e.message);
      setText(m);
      setMsgs((x) => x.slice(0, -1));
    } finally {
      setSending(false);
    }
  };

  const clear = async () => {
    setConfirmClear(false);
    try { await api.chatClear(session.uid); setMsgs([]); } catch (e) { setErr(e.message); }
  };

  return (
    <div className="animate-fade-up">
      <ConfirmModal
        open={confirmClear}
        title="Clear conversation?"
        message="This removes your chat history with Raah Mentor. Your roadmap, quiz scores, and profile remain saved."
        confirmLabel="Clear chat"
        variant="danger"
        onConfirm={clear}
        onCancel={() => setConfirmClear(false)}
      />

      <PageHeader
        eyebrow="AI Companion & Interview Prep"
        title="Raah Mentor"
        action={
          msgs?.length > 0 && (
            <button
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-mute transition hover:border-coral/50 hover:text-coral"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear chat
            </button>
          )
        }
      >
        Ask about concepts, projects, mock interviews, or internship prep. Replies adapt to your profile and roadmap.
      </PageHeader>

      {err && <ErrorBox message={err} />}

      <Panel variant="elevated" className="flex h-[68dvh] min-h-[460px] flex-col overflow-hidden p-0">
        {/* Top quick-action strip */}
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-paper/60 px-4 py-3">
          <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-mute">
            <Sparkles className="h-3.5 w-3.5 text-marigold" /> Quick prompts:
          </span>
          {PROMPT_GROUPS.map((g) => (
            <button
              key={g.label}
              type="button"
              onClick={() => send(g.text)}
              disabled={sending}
              className="rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-ink transition hover:border-ink hover:bg-mist disabled:opacity-45"
            >
              {g.label}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5" aria-live="polite">
          {msgs && msgs.length === 0 && (
            <div className="mx-auto max-w-lg py-10 text-center">
              <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-ink to-indigo text-marigold shadow-md">
                <Bot className="h-7 w-7" />
              </div>
              <p className="font-display text-xl font-bold text-ink">How can I help today?</p>
              <p className="mt-1.5 text-sm text-mute">
                Try a mock interview, ask for a project breakdown, or clarify any topic in Hinglish or English.
              </p>
              <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {PROMPT_GROUPS.map((g) => (
                  <button
                    key={g.label}
                    onClick={() => send(g.text)}
                    className="rounded-xl border border-line bg-paper/50 p-3 text-left text-xs font-medium text-ink transition hover:border-ink hover:bg-white"
                  >
                    <b className="block font-display text-indigo">{g.label}</b>
                    <span className="mt-0.5 block text-mute">{g.text}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-4">
            {(msgs || []).map((m) => {
              const isUser = m.role === "user";
              return (
                <div key={m.id} className={`flex items-start gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
                  {!isUser && (
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-ink text-marigold shadow-xs">
                      <Bot className="h-4 w-4" />
                    </span>
                  )}
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 shadow-xs ${
                      isUser
                        ? "rounded-tr-sm bg-gradient-to-br from-ink to-ink-soft text-white"
                        : "rounded-tl-sm border border-line/80 bg-paper/75 text-ink"
                    }`}
                  >
                    <FormattedText text={m.content} />
                  </div>
                  {isUser && (
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-marigold text-ink shadow-xs">
                      <User className="h-4 w-4" />
                    </span>
                  )}
                </div>
              );
            })}

            {sending && (
              <div className="flex items-start gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-ink text-marigold">
                  <Bot className="h-4 w-4" />
                </span>
                <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-line/80 bg-paper/75 px-4 py-3.5 text-sm text-mute">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-indigo [animation-delay:-0.2s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-indigo [animation-delay:-0.1s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-indigo" />
                </div>
              </div>
            )}
          </div>
          <div ref={end} />
        </div>

        {/* Input */}
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-end gap-3 border-t border-line bg-white p-3.5">
          <textarea
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={1000}
            placeholder="Ask anything in English or Hinglish... (Enter to send)"
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            className="max-h-32 flex-1 resize-none rounded-xl border border-line bg-paper/40 px-4 py-3 text-[15px] outline-none transition focus:border-ink focus:bg-white"
            aria-label="Your question"
          />
          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-ink-soft disabled:opacity-40"
          >
            <span>Send</span>
            <Send className="h-4 w-4" />
          </button>
        </form>
      </Panel>
    </div>
  );
}
