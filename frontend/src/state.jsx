import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { api, setToken } from "./api";

export const STEPS = [
  { path: "/profile", label: "Profile", hint: "Tell us where you are" },
  { path: "/careers", label: "Careers", hint: "Paths that fit you" },
  { path: "/quiz", label: "Skills quiz", hint: "Check what you know" },
  { path: "/gap", label: "Skill gap", hint: "See what is missing" },
  { path: "/roadmap", label: "Roadmap", hint: "Your week-by-week plan" },
  { path: "/projects", label: "Projects", hint: "Build your portfolio" },
  { path: "/progress", label: "Progress", hint: "Track your journey" },
];

const KEY = "raah.session.v1";
const FRESH = { uid: null, name: "", role: null, maxStep: 0, done: [] };

function readSession() {
  try {
    return { ...FRESH, ...(JSON.parse(localStorage.getItem(KEY)) || {}) };
  } catch {
    return FRESH;
  }
}

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [session, setSession] = useState(readSession);
  const [account, setAccount] = useState(null); // the logged-in account (from /api/me)
  const [data, setDataState] = useState({}); // in-memory AI results (re-fetched from the backend cache on reload)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(session)); } catch { /* storage unavailable */ }
  }, [session]);

  const setData = useCallback((k, v) => setDataState((d) => ({ ...d, [k]: v })), []);
  const clear = useCallback((...keys) => setDataState((d) => {
    const n = { ...d };
    keys.forEach((k) => delete n[k]);
    return n;
  }), []);

  // Mark a step finished and unlock up to a step index (default: the next one)
  const mark = useCallback((i, unlockTo = i + 1) => setSession((s) => {
    const done = [...s.done];
    done[i] = true;
    const maxStep = Math.max(s.maxStep, unlockTo);
    if (s.done[i] && maxStep === s.maxStep) return s;
    return { ...s, done, maxStep };
  }), []);

  const startSession = useCallback((uid, name) => {
    setDataState({});
    setSession({ ...FRESH, uid, name });
  }, []);

  const chooseRole = useCallback((role) => {
    setSession((s) => {
      if (s.role === role) return s;
      return { ...s, role, done: s.done.slice(0, 2), maxStep: Math.min(s.maxStep, 2) };
    });
    setDataState((d) => {
      if (d.roleKey === role) return d;
      const n = { ...d, roleKey: role };
      ["quiz", "quizResult", "gap", "roadmap", "projects", "dashboard", "roadmapOutdated"].forEach((k) => delete n[k]);
      return n;
    });
  }, []);

  const finishQuiz = useCallback((result) => {
    setDataState((d) => {
      const n = { ...d, quizResult: result };
      delete n.gap;
      delete n.projects;
      delete n.dashboard;
      // A roadmap already exists: tell the user their plan can be refreshed with the new scores
      if (session.maxStep >= 5) n.roadmapOutdated = true;
      return n;
    });
  }, [session.maxStep]);

  // Rebuild journey progress from what the server knows about this account
  const hydrate = useCallback((me) => {
    setAccount(me);
    const p = !!me.profile, r = !!me.selected_role, a = !!me.has_assessment, rm = !!me.has_roadmap;
    const maxStep = !p ? 0 : !r ? 1 : !a ? 2 : !rm ? 4 : 6;
    setSession({ uid: me.user_id, name: me.name, role: me.selected_role, maxStep, done: [p, r, a, a, rm, false, false] });
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    setAccount(null);
    setDataState({});
    setSession(FRESH);
  }, []);

  const reset = useCallback(() => {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    setDataState({});
    setSession(FRESH);
  }, []);

  const patchTask = useCallback((taskId, done) => setDataState((d) => {
    if (!d.roadmap) return d;
    return {
      ...d,
      roadmap: {
        ...d.roadmap,
        weeks: d.roadmap.weeks.map((w) => ({
          ...w,
          tasks: w.tasks.map((t) => (t.id === taskId ? { ...t, done } : t)),
        })),
      },
    };
  }), []);

  // Optimistic: tick instantly, roll back if the server says no
  const toggleTask = useCallback(async (taskId, done, { refreshDashboard = false } = {}) => {
    patchTask(taskId, done);
    try {
      await api.updateTask(session.uid, taskId, done);
      if (refreshDashboard) setData("dashboard", await api.dashboard(session.uid));
      else clear("dashboard");
    } catch (e) {
      patchTask(taskId, !done);
      throw e;
    }
  }, [session.uid, patchTask, setData, clear]);

  return (
    <Ctx.Provider value={{ account, hydrate, logout, session, data, setData, clear, mark, startSession, chooseRole, finishQuiz, reset, toggleTask }}>
      {children}
    </Ctx.Provider>
  );
}

/** Fetch an AI result once, keep it in memory, expose loading + error + retry. */
export function useResource(key, fetcher, enabled = true) {
  const { data, setData } = useApp();
  const [status, setStatus] = useState({ loading: false, error: null });
  const fetchRef = useRef(fetcher);
  fetchRef.current = fetcher;
  const inflight = useRef(false);

  const run = useCallback(async () => {
    if (inflight.current) return;
    inflight.current = true;
    setStatus({ loading: true, error: null });
    try {
      setData(key, await fetchRef.current());
      setStatus({ loading: false, error: null });
    } catch (e) {
      setStatus({ loading: false, error: e.message });
    } finally {
      inflight.current = false;
    }
  }, [key, setData]);

  const has = data[key] !== undefined;
  useEffect(() => {
    if (enabled && !has && !status.error) run();
  }, [enabled, has, status.error, run]);

  return {
    value: data[key],
    loading: status.loading || (enabled && !has && !status.error),
    error: status.error,
    retry: run,
  };
}
