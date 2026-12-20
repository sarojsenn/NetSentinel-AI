import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Bell, Sun, Moon } from 'lucide-react';
import { navGroups } from '../../data/dashboardData.js';

export default function Navbar({ onMenu, dark, onToggleTheme }) {
  const [now, setNow] = useState(new Date());
  const { pathname } = useLocation();
  const title = navGroups.flatMap((g) => g.items).find((i) => i.path === pathname)?.label || 'Overview';

  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t); }, []);
  const stamp = now.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <header className="sticky top-0 z-20 h-16 bg-surface/95 backdrop-blur border-b border-line flex items-center gap-3 px-4 sm:px-6">
      <button className="lg:hidden p-2 -ml-2 min-w-[40px] min-h-[40px]" onClick={onMenu} aria-label="Open menu"><Menu size={20} /></button>
      <div className="flex-1 min-w-0">
        <h1 className="font-semibold leading-tight truncate">{title}</h1>
        <nav aria-label="Breadcrumb" className="text-xs text-muted hidden sm:block">
          <Link to="/" className="hover:text-ink">Home</Link> / {title}
        </nav>
      </div>

      <div className="hidden md:flex items-center gap-2 text-sm"><span className="w-2 h-2 rounded-full bg-ok" /> Monitoring Active</div>
      <div className="hidden xl:block text-sm text-muted border-l border-line pl-4">{stamp}</div>

      <button onClick={onToggleTheme} className="p-2 min-w-[40px] min-h-[40px] rounded hover:bg-ink/5" aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
        {dark ? <Sun size={18} /> : <Moon size={18} />}
      </button>
      <button className="relative p-2 min-w-[40px] min-h-[40px] rounded hover:bg-ink/5" aria-label="Notifications, 2 unread">
        <Bell size={18} />
        <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-bad text-[10px] font-semibold text-white grid place-items-center">2</span>
      </button>
      <div className="flex items-center gap-2 pl-3 border-l border-line">
        <div className="w-8 h-8 rounded bg-ink text-bg grid place-items-center text-xs font-bold">NS</div>
        <div className="hidden sm:block text-sm leading-tight">Administrator</div>
      </div>
    </header>
  );
}
