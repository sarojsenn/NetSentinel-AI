import { NavLink } from 'react-router-dom';
import { LogOut, X } from 'lucide-react';
import { navGroups } from '../../data/dashboardData.js';

function Logo() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
      <rect width="34" height="34" rx="6" className="fill-ink" />
      <g stroke="rgb(var(--bg))" strokeWidth="1.5" fill="none">
        <path d="M17 17 8 9M17 17l10-7M17 17l-6 10M17 17l9 8" />
      </g>
      <circle cx="17" cy="17" r="3.6" className="fill-inbound" />
      {[[8, 9], [27, 10], [11, 27], [26, 25]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.2" fill="rgb(var(--bg))" />)}
    </svg>
  );
}

export default function Sidebar({ open, onClose, onLogout }) {
  return (
    <>
      {open && <div className="fixed inset-0 bg-ink/40 z-30 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <aside className={`fixed inset-y-0 left-0 z-40 w-[250px] bg-surface border-r border-line flex flex-col transition-transform duration-200 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center gap-3 px-4 h-16 border-b border-line">
          <Logo />
          <div className="leading-tight flex-1">
            <div className="font-bold text-[15px]">NetSentinel AI</div>
            <div className="text-[11px] text-muted">Intelligent Network Monitoring</div>
          </div>
          <button className="lg:hidden p-2 -mr-2" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3" aria-label="Main">
          {navGroups.map((g) => (
            <div key={g.label} className="mb-3">
              <div className="px-4 py-1.5 text-[11px] font-semibold tracking-wider uppercase text-muted">{g.label}</div>
              {g.items.map(({ label, path, icon: Icon }) => (
                <NavLink key={path} to={path} end={path === '/'}
                  className={({ isActive }) => `flex items-center gap-3 mx-2 px-3 min-h-[40px] rounded text-sm border-l-2 transition-colors ${isActive ? 'bg-inbound/10 border-inbound font-semibold' : 'border-transparent text-muted hover:text-ink hover:bg-ink/5'}`}>
                  <Icon size={17} strokeWidth={1.8} /> {label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="border-t border-line p-4 text-xs">
          <div className="flex items-center gap-2 font-medium"><span className="live-dot w-2 h-2 rounded-full bg-ok" /> All Systems Operational</div>
          <div className="text-muted mt-1">Version 1.0.0</div>
          <button
            type="button"
            onClick={onLogout}
            className="mt-3 flex items-center gap-2 w-full min-h-[40px] px-3 rounded text-sm font-medium text-muted border border-line hover:text-ink hover:bg-ink/5 transition-colors"
          >
            <LogOut size={17} strokeWidth={1.8} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
