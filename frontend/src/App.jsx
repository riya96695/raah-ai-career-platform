import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { api, hasToken } from "./api";
import { useApp } from "./state.jsx";
import { Loader } from "./components/ui.jsx";
import Shell from "./components/Shell.jsx";
import Welcome from "./pages/Welcome.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Setup from "./pages/Setup.jsx";
import Profile from "./pages/Profile.jsx";
import Careers from "./pages/Careers.jsx";
import Quiz from "./pages/Quiz.jsx";
import Gap from "./pages/Gap.jsx";
import Roadmap from "./pages/Roadmap.jsx";
import Projects from "./pages/Projects.jsx";
import Progress from "./pages/Progress.jsx";
import Chat from "./pages/Chat.jsx";
import Account from "./pages/Account.jsx";
import Explore from "./pages/Explore.jsx";
import Opportunities from "./pages/Opportunities.jsx";
import Digest from "./pages/Digest.jsx";
import Nudges from "./pages/Nudges.jsx";

export default function App() {
  const { hydrate, logout } = useApp();
  const [ready, setReady] = useState(!hasToken());

  useEffect(() => {
    if (hasToken()) api.me().then(hydrate).catch(() => logout()).finally(() => setReady(true));
    const out = () => logout();
    window.addEventListener("raah-logout", out);
    return () => window.removeEventListener("raah-logout", out);
  }, [hydrate, logout]);

  if (!ready) return <Loader label="Opening Raah" hints={["Checking your session"]} />;

  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/login" element={<Login />} />
      <Route element={<Shell />}>
        <Route path="/home" element={<Dashboard />} />
        <Route path="/setup" element={<Setup />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/gap" element={<Gap />} />
        <Route path="/roadmap" element={<Roadmap />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/account" element={<Account />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/opportunities" element={<Opportunities />} />
        <Route path="/digest" element={<Digest />} />
        <Route path="/nudges" element={<Nudges />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
