import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

export default function DashboardLayout({ onLogout }) {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(() => {
    try { const s = localStorage.getItem('ns-theme'); return s ? s === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches; } catch { return false; }
  });
  const { pathname } = useLocation();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try { localStorage.setItem('ns-theme', dark ? 'dark' : 'light'); } catch {}
  }, [dark]);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="min-h-screen">
      <Sidebar open={open} onClose={() => setOpen(false)} onLogout={onLogout} />
      <div className="lg:pl-[250px] flex flex-col min-h-screen min-w-0">
        <Navbar onMenu={() => setOpen(true)} dark={dark} onToggleTheme={() => setDark((d) => !d)} />
        <main className="flex-1 paper px-4 sm:px-6 py-6 min-w-0">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}
