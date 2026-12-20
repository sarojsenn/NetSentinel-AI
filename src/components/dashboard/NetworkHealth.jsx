import StatusBadge from '../common/StatusBadge.jsx';
import { health } from '../../data/dashboardData.js';

const stats = [
  ['Network Availability', health.availability], ['Active Monitoring Interfaces', health.interfaces], ['Active Alerts', health.alerts],
];

export default function NetworkHealth() {
  return (
    <section className="panel grid lg:grid-cols-5" aria-label="Network health summary">
      <div className="lg:col-span-3 p-5">
        <div className="text-sm text-muted">Overall Network Status</div>
        <div className="flex items-center gap-3 mt-1">
          <span className="live-dot w-3 h-3 rounded-full bg-ok" />
          <span className="text-3xl font-bold tracking-tight">{health.status}</span>
        </div>
        <p className="text-sm text-muted mt-2 max-w-lg">{health.note}</p>
        <dl className="grid grid-cols-3 mt-5 border border-line rounded divide-x divide-line">
          {stats.map(([k, v]) => (
            <div key={k} className="p-3"><dt className="text-xs text-muted leading-tight">{k}</dt><dd className="text-xl font-semibold mt-1">{v}</dd></div>
          ))}
        </dl>
      </div>
      {/* Interface rack: utilisation per monitored interface */}
      <div className="lg:col-span-2 p-5 border-t lg:border-t-0 lg:border-l border-line">
        <div className="text-sm font-semibold mb-3">Interface utilisation</div>
        <ul className="space-y-3">
          {health.ports.map((p) => (
            <li key={p.name}>
              <div className="flex items-center justify-between text-sm">
                <span><span className="font-semibold">{p.name}</span> <span className="text-muted text-xs">{p.role}</span></span>
                <span className="flex items-center gap-2">{p.load}% {p.state === 'warn' && <StatusBadge label="Warning" />}</span>
              </div>
              <div className="h-2 mt-1 bg-line/60 rounded-sm overflow-hidden" role="img" aria-label={`${p.name} at ${p.load}%`}>
                <div className={`h-full ${p.state === 'warn' ? 'bg-outbound' : 'bg-inbound'}`} style={{ width: `${p.load}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
