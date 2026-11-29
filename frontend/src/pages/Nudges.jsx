import { useEffect, useState } from "react";
import { Bell, BellRing, CheckCircle2, Clock, Send, Sparkles } from "lucide-react";
import { api } from "../api";
import { useApp } from "../state.jsx";
import { Button, ErrorBox, Loader, PageHeader, Panel, Tag } from "../components/ui.jsx";

export default function Nudges() {
  const { session } = useApp();
  const [cfg, setCfg] = useState({
    enabled: true,
    channel: "in_app",
    telegram_bot_token: "",
    telegram_chat_id: "",
    inactivity_days_threshold: 3,
  });
  const [logs, setLogs] = useState([]);
  const [daysInactive, setDaysInactive] = useState(3);
  const [latestNudge, setLatestNudge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [genBusy, setGenBusy] = useState(false);
  const [savedMsg, setSavedMsg] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    api.nudgesGet(session.uid)
      .then((r) => {
        if (r.config) setCfg(r.config);
        setLogs(r.logs || []);
      })
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  }, [session.uid]);

  const saveConfig = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    setSavedMsg(null);
    try {
      await api.nudgesSaveConfig(session.uid, cfg);
      setSavedMsg("Automation settings saved!");
      setTimeout(() => setSavedMsg(null), 2500);
    } catch (x) {
      setErr(x.message);
    } finally {
      setSaving(false);
    }
  };

  const triggerNudge = async (sendTelegram = false) => {
    setGenBusy(true);
    setErr(null);
    try {
      const r = await api.nudgesGenerate(session.uid, { days_inactive: daysInactive, send_telegram: sendTelegram });
      setLatestNudge(r.nudge);
      setLogs((prev) => [r.log, ...prev]);
      if (!sendTelegram && "Notification" in window && Notification.permission === "granted") {
        new Notification(r.nudge.headline, { body: r.nudge.message });
      }
    } catch (x) {
      setErr(x.message);
    } finally {
      setGenBusy(false);
    }
  };

  const askBrowserPerm = async () => {
    if (!("Notification" in window)) return;
    await Notification.requestPermission();
  };

  if (loading) return <Loader label="Loading Smart Nudge Automation" hints={["Checking reminder schedule", "Loading nudge history"]} />;

  return (
    <div className="animate-fade-up">
      <PageHeader eyebrow="Accountability Automation" title="Smart Nudges">
        Raah doesn&apos;t just generate a roadmap and disappear — it tracks inactivity and sends personalised micro-nudges via Browser or Telegram Bot.
      </PageHeader>

      {err && <ErrorBox message={err} />}

      {/* Live Demo / Trigger Card */}
      <Panel variant="hero" className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-semibold text-marigold">
              <Sparkles className="h-3.5 w-3.5" /> AI Accountability Trigger
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-white">Simulate inactivity &amp; trigger nudge</h2>
            <p className="mt-1 text-sm text-white/75">
              Test what happens when a student hasn&apos;t opened their roadmap for <b>{daysInactive} days</b>.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-3 text-xs font-semibold text-white/85">
                Days inactive: <span className="rounded-lg bg-marigold px-2.5 py-0.5 font-bold text-ink">{daysInactive}d</span>
                <input type="range" min="1" max="10" value={daysInactive} onChange={(e) => setDaysInactive(+e.target.value)} className="w-32 accent-marigold" />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button variant="accent" onClick={() => triggerNudge(false)} disabled={genBusy}>
              <BellRing className="h-4 w-4" /> {genBusy ? "Writing nudge..." : "Trigger Smart Nudge"}
            </Button>
            {cfg.telegram_bot_token && cfg.telegram_chat_id && (
              <Button variant="jade" onClick={() => triggerNudge(true)} disabled={genBusy}>
                <Send className="h-4 w-4" /> Send to Telegram
              </Button>
            )}
          </div>
        </div>

        {latestNudge && (
          <div className="mt-6 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xs">
            <p className="text-xs font-bold uppercase tracking-wider text-marigold">Generated Nudge Preview</p>
            <h3 className="mt-1 text-lg font-bold text-white">{latestNudge.headline}</h3>
            <p className="mt-1.5 text-sm text-white/90">{latestNudge.message}</p>
            <p className="mt-3 inline-flex items-center gap-2 rounded-xl bg-jade/25 px-3 py-1.5 text-xs font-semibold text-emerald-200">
              <Clock className="h-3.5 w-3.5" /> 20-min micro-task: {latestNudge.micro_task}
            </p>
          </div>
        )}
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Automation Config */}
        <Panel>
          <h2 className="text-lg font-bold text-ink">Delivery Channel Settings</h2>
          <p className="mt-1 text-xs text-mute">Connect a free Telegram bot (via @BotFather) or enable browser alerts.</p>

          <form onSubmit={saveConfig} className="mt-5 space-y-4">
            <label className="flex items-center justify-between rounded-xl border border-line bg-paper/45 p-3.5">
              <span className="text-sm font-semibold text-ink">Enable automatic inactivity nudges</span>
              <input
                type="checkbox"
                checked={cfg.enabled}
                onChange={(e) => setCfg((p) => ({ ...p, enabled: e.target.checked }))}
                className="h-5 w-5 accent-jade"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              {[
                ["in_app", "In-App + Browser"],
                ["telegram", "Telegram Bot"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCfg((p) => ({ ...p, channel: id }))}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                    cfg.channel === id ? "border-ink bg-ink text-white" : "border-line bg-white text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {cfg.channel === "in_app" && (
              <Button type="button" variant="ghost" className="w-full text-xs" onClick={askBrowserPerm}>
                <Bell className="h-4 w-4 text-indigo" /> Enable Browser Desktop Notifications
              </Button>
            )}

            {cfg.channel === "telegram" && (
              <div className="space-y-3 rounded-xl border border-line bg-paper/40 p-4">
                <label className="block text-xs font-semibold text-ink">
                  Telegram Bot Token
                  <input
                    value={cfg.telegram_bot_token}
                    onChange={(e) => setCfg((p) => ({ ...p, telegram_bot_token: e.target.value }))}
                    placeholder="123456:ABC-DEF..."
                    className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-xs"
                  />
                </label>
                <label className="block text-xs font-semibold text-ink">
                  Telegram Chat ID
                  <input
                    value={cfg.telegram_chat_id}
                    onChange={(e) => setCfg((p) => ({ ...p, telegram_chat_id: e.target.value }))}
                    placeholder="e.g. 987654321"
                    className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-xs"
                  />
                </label>
              </div>
            )}

            <div className="flex items-center gap-3">
              <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save Settings"}</Button>
              {savedMsg && <span className="inline-flex items-center gap-1 text-xs font-bold text-jade"><CheckCircle2 className="h-4 w-4" /> {savedMsg}</span>}
            </div>
          </form>
        </Panel>

        {/* Nudge History */}
        <Panel>
          <h2 className="text-lg font-bold text-ink">Nudge History ({logs.length})</h2>
          <p className="mt-1 text-xs text-mute">Recent AI-generated reminders and delivery status.</p>

          {logs.length === 0 ? (
            <p className="mt-6 rounded-xl bg-paper/60 p-4 text-sm text-mute">
              No nudges sent yet. Click &ldquo;Trigger Smart Nudge&rdquo; above to preview one!
            </p>
          ) : (
            <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
              {logs.map((l) => (
                <div key={l.id} className="rounded-xl border border-line/80 bg-paper/40 p-3.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <Tag tone={l.channel === "telegram" ? "indigo" : "marigold"}>{l.channel}</Tag>
                    <Tag tone={l.delivered ? "jade" : "coral"}>{l.status_note || (l.delivered ? "Delivered" : "Failed")}</Tag>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-ink-soft">{l.message}</p>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
