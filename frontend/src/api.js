const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

let token = null;
try { token = localStorage.getItem("raah.token"); } catch { /* storage unavailable */ }
export const hasToken = () => !!token;
export function setToken(t) {
  token = t;
  try { t ? localStorage.setItem("raah.token", t) : localStorage.removeItem("raah.token"); } catch { /* ignore */ }
}

async function call(path, method = "POST", body) {
  let r;
  try {
    r = await fetch(BASE + path, {
      method,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Check that the backend is running on " + BASE);
  }
  const data = await r.json().catch(() => ({}));
  if (r.status === 401 && token) window.dispatchEvent(new Event("raah-logout"));
  if (!r.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Something went wrong. Try again.");
  return data;
}

export const api = {
  // Accounts
  signup: (b) => call("/api/auth/signup", "POST", b),
  login: (b) => call("/api/auth/login", "POST", b),
  me: () => call("/api/me", "GET"),
  // 1-2. Onboarding and career exploration
  saveProfile: (id, b) => call(`/api/profile/${id}`, "PUT", b),
  careers: (id) => call(`/api/careers/${id}`),
  select: (id, role) => call(`/api/careers/${id}/select`, "POST", { role }),
  // 3. Skill assessment
  startAssessment: (id) => call(`/api/assessment/start/${id}`),
  submit: (b) => call("/api/assessment/submit", "POST", b),
  // 4. Skill gap
  gap: (id) => call(`/api/gap/${id}`),
  // 5. Roadmap
  createRoadmap: (id) => call(`/api/roadmap/${id}`),
  getRoadmap: (id) => call(`/api/roadmap/${id}`, "GET"),
  // 6. Projects
  projects: (id) => call(`/api/projects/${id}`),
  // 7. Progress
  updateTask: (id, taskId, done) => call(`/api/roadmap/${id}/tasks/${taskId}`, "POST", { done }),
  dashboard: (id) => call(`/api/dashboard/${id}`, "GET"),
  // AI mentor chat
  chatHistory: (id) => call(`/api/chat/${id}`, "GET"),
  chatSend: (id, message) => call(`/api/chat/${id}`, "POST", { message }),
  chatClear: (id) => call(`/api/chat/${id}`, "DELETE"),
  // 9. Zero-Knowledge Explorer
  exploreMap: () => call("/api/explore/map", "GET"),
  exploreRecommend: (id, b) => call(`/api/explore/recommend/${id}`, "POST", b),
  // 10. Opportunity Radar
  opportunities: (id) => call(`/api/opportunities/${id}`, "GET"),
  opportunityCover: (id, opportunityId) => call(`/api/opportunities/${id}/cover`, "POST", { opportunity_id: opportunityId }),
  // 11. Daily Tech Digest
  digest: (id) => call(`/api/digest/${id}`, "POST"),
  // 12. Smart Nudges
  nudgesGet: (id) => call(`/api/nudges/${id}`, "GET"),
  nudgesSaveConfig: (id, b) => call(`/api/nudges/${id}/config`, "PUT", b),
  nudgesGenerate: (id, b) => call(`/api/nudges/${id}/generate`, "POST", b),
};
