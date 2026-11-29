import { useEffect, useRef, useState } from "react";
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  BarChart3,
  BellRing,
  Briefcase,
  ChevronDown,
  Compass,
  FolderGit2,
  Globe,
  Home,
  Layers,
  LogOut,
  Map,
  MessageSquareCode,
  Newspaper,
  Settings,
  SlidersHorizontal,
  User,
} from "lucide-react";
import { STEPS, useApp } from "../state.jsx";
import { BrandMark } from "./ui.jsx";

const ROUTE_TITLES = {
  "/home": "Overview",
  "/setup": "Career Setup",
  "/chat": "AI Mentor",
  "/account": "My Profile",
  "/explore": "Tech World Map",
  "/opportunities": "Opportunity Radar",
  "/digest": "Daily Tech Digest",
  "/nudges": "Smart Nudges",
  "/profile": "Profile Setup",
  "/careers": "Career Paths",
  "/quiz": "Skills Diagnostic",
  "/gap": "Skill Gap",
  "/roadmap": "Roadmap",
  "/projects": "Projects",
  "/progress": "Progress",
};

export default function Shell() {
  const { session, account, logout } = useApp();
  const loc = useLocation();
  const nav = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const idx = STEPS.findIndex((s) => s.path === loc.pathname);
  const hasSetupDone = !!session.done[4]; // Once roadmap is generated, onboarding steps disappear from main UI

  useEffect(() => {
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (!account) return <Navigate to="/login" replace />;
  if (!account.profile && loc.pathname !== "/profile" && loc.pathname !== "/explore" && loc.pathname !== "/setup") {
    return <Navigate to="/profile" replace />;
  }
  if (idx > session.maxStep) return <Navigate to={STEPS[session.maxStep].path} replace />;

  const pageTitle = ROUTE_TITLES[loc.pathname] || "Workspace";

  const coreLinks = [
    ["/home", "Overview", Home],
    ...(hasSetupDone
      ? [
          ["/roadmap", "Roadmap", Map],
          ["/gap", "Skill Gap", BarChart3],
          ["/projects", "Projects", FolderGit2],
          ["/progress", "Analytics", Activity],
        ]
      : []),
  ];

  const intelligenceLinks = [
    ["/opportunities", "Opportunities", Briefcase],
    ["/digest", "Tech Digest", Newspaper],
    ["/nudges", "Smart Nudges", BellRing],
    ["/chat", "AI Mentor", MessageSquareCode],
    ["/explore", "Tech World Map", Globe],
  ];

  return (
    <div className="min-h-screen bg-paper">
      {/* Clean Production Sidebar — Zero step clutter */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[228px] flex-col border-r border-zinc-800 bg-zinc-950 px-3 py-4 text-zinc-300 lg:flex">
        <div className="flex items-center justify-between px-2 pb-4 border-b border-zinc-800/80">
          <NavLink to="/" className="rounded-lg outline-offset-4">
            <BrandMark dark size="sm" />
          </NavLink>
          <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 ring-1 ring-zinc-800">
            PRO
          </span>
        </div>

        <nav className="mt-4 grid gap-0.5" aria-label="Core workspace">
          <p className="mb-1 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Workspace</p>
          {coreLinks.map(([to, t, Icon]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition ${
                  isActive ? "bg-zinc-800 text-white" : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                }`
              }
            >
              <Icon className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
              <span className="truncate">{t}</span>
            </NavLink>
          ))}
        </nav>

        <nav className="mt-5 grid gap-0.5" aria-label="Career intelligence">
          <p className="mb-1 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Intelligence</p>
          {intelligenceLinks.map(([to, t, Icon]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition ${
                  isActive ? "bg-zinc-800 text-white" : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                }`
              }
            >
              <Icon className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span className="truncate">{t}</span>
            </NavLink>
          ))}
        </nav>

        {/* Single dedicated Setup link — only highlighted if setup isn't finished, otherwise discreet */}
        <div className="mt-auto border-t border-zinc-800/80 pt-3">
          <NavLink
            to="/setup"
            className={({ isActive }) =>
              `flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                isActive ? "bg-zinc-800 text-white" : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
              }`
            }
          >
            <span className="flex items-center gap-2">
              <Layers className="h-3.5 w-3.5 text-zinc-400" />
              <span>Career Setup</span>
            </span>
            {!hasSetupDone && (
              <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 font-mono text-[10px] text-indigo-300">
                {session.done.filter(Boolean).length}/7
              </span>
            )}
          </NavLink>
        </div>
      </aside>

      {/* Top Application Header with Top-Right Profile Menu */}
      <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur-md lg:pl-[228px]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <NavLink to="/" className="lg:hidden">
              <BrandMark size="sm" />
            </NavLink>
            <div className="hidden items-center gap-2 text-xs lg:flex">
              <span className="font-medium text-mute">Raah</span>
              <span className="text-zinc-300">/</span>
              <span className="font-semibold text-ink">{pageTitle}</span>
            </div>
            {session.role && (
              <span className="hidden items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-semibold text-zinc-700 sm:inline-flex">
                <Compass className="h-3 w-3 text-indigo" /> {session.role}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Smart Nudge Bell */}
            <NavLink
              to="/nudges"
              title="Smart Nudges"
              className="relative grid h-8 w-8 place-items-center rounded-lg border border-line bg-white text-zinc-600 transition hover:border-zinc-300 hover:text-ink"
            >
              <BellRing className="h-3.5 w-3.5" />
              <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-amber-500" />
            </NavLink>

            {/* Top-Right User Profile Menu */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 rounded-lg border border-line bg-white py-1 pl-1.5 pr-2.5 text-left transition hover:border-zinc-300 hover:bg-zinc-50"
                aria-expanded={menuOpen}
              >
                <span className="grid h-6 w-6 place-items-center rounded-md bg-ink font-display text-xs font-bold text-white">
                  {account.name?.[0]?.toUpperCase() || "S"}
                </span>
                <span className="hidden max-w-28 truncate text-xs font-semibold text-ink sm:block">{account.name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-mute" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-1.5 w-56 rounded-xl border border-line bg-white p-1.5 shadow-lg animate-fade-up">
                  <div className="border-b border-line px-3 py-2">
                    <p className="truncate text-xs font-bold text-ink">{account.name}</p>
                    <p className="truncate text-[11px] text-mute">{account.email}</p>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={() => { setMenuOpen(false); nav("/account"); }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-ink hover:bg-zinc-100"
                    >
                      <User className="h-3.5 w-3.5 text-mute" /> My Profile
                    </button>
                    <button
                      onClick={() => { setMenuOpen(false); nav("/setup"); }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-ink hover:bg-zinc-100"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5 text-mute" /> Career Setup (7 Steps)
                    </button>
                    <button
                      onClick={() => { setMenuOpen(false); nav("/profile"); }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-ink hover:bg-zinc-100"
                    >
                      <Settings className="h-3.5 w-3.5 text-mute" /> Edit Preferences
                    </button>
                  </div>
                  <div className="border-t border-line pt-1">
                    <button
                      onClick={() => { setMenuOpen(false); logout(); nav("/login"); }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-coral hover:bg-rose-50"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Log out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-white/95 backdrop-blur-md lg:hidden">
        {[
          ["/home", "Home", Home],
          ["/setup", "Setup", Layers],
          ["/opportunities", "Radar", Briefcase],
          ["/digest", "Digest", Newspaper],
          ["/chat", "Mentor", MessageSquareCode],
        ].map(([to, t, Icon]) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive ? "text-indigo font-semibold" : "text-mute"}`
            }
          >
            <Icon className="h-4 w-4" />
            <span>{t}</span>
          </NavLink>
        ))}
      </nav>

      {/* Main workspace canvas */}
      <main className="pb-20 lg:pb-10 lg:pl-[228px]">
        <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-7">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
