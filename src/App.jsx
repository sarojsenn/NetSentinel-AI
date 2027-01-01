import { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import DashboardLayout from './components/layout/DashboardLayout.jsx';
import Overview from './pages/Overview.jsx';
import Landing from './pages/Landing.jsx';
import AuthPage from './pages/AuthPage.jsx';
import LiveMonitoring from "./pages/LiveMonitoring.jsx";
import { navGroups } from './data/dashboardData.js';
import { clearUser, getUser, saveUser } from './auth.js';

// Placeholder for pages other team members will build.
const Placeholder = ({ title }) => (
  <div className="panel p-6 max-w-xl">
    <h2 className="font-semibold">{title}</h2>
    <p className="text-sm text-muted mt-1">This page has not been built yet. Add it in src/pages and register it in App.jsx.</p>
  </div>
);

export default function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getUser());
  const login = (u) => { saveUser(u); setUser(u); };
  const logout = () => {
    clearUser();
    setUser(null);
    navigate('/', { replace: true });
  };
  const others = navGroups
  .flatMap((g) => g.items)
  .filter(
    (i) => i.path !== '/' && i.path !== '/live-monitoring'
  );

  // Landing and auth are public. The dashboard stays exactly as built, at "/" and its sub-pages, once signed in.
  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<Landing onAuth={login} />} />
        <Route path="/login" element={<AuthPage mode="login" onAuth={login} />} />
        <Route path="/signup" element={<AuthPage mode="signup" onAuth={login} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }
  return (
    <Routes>
      <Route path="/welcome" element={<Landing signedIn />} />
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route path="/signup" element={<Navigate to="/" replace />} />
      <Route element={<DashboardLayout onLogout={logout} />}>
        <Route path="/" element={<Overview />} />
        <Route
  path="/live-monitoring"
  element={<LiveMonitoring />}
/>
        {others.map((i) => <Route key={i.path} path={i.path} element={<Placeholder title={i.label} />} />)}
      </Route>
    </Routes>
  );
}
