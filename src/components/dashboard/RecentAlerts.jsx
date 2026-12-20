import SectionHeader from '../common/SectionHeader.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import { alerts } from '../../data/dashboardData.js';

export default function RecentAlerts() {
  return (
    <section className="panel h-full flex flex-col" aria-label="Recent alerts">
      <SectionHeader title="Recent Alerts" />
      <ul className="flex-1 divide-y divide-line">
        {alerts.map((a) => (
          <li key={a.title} className="px-4 py-3">
            <div className="flex items-start justify-between gap-3">
              <span className="text-sm font-medium">{a.title}</span><StatusBadge label={a.severity} />
            </div>
            <div className="flex items-center justify-between mt-1.5 text-xs text-muted">
              <span>Today, {a.time}</span><StatusBadge label={a.status} />
            </div>
          </li>
        ))}
      </ul>
      <div className="px-4 py-3 border-t border-line"><a href="#" className="text-sm font-medium text-inbound hover:underline">View All Alerts</a></div>
    </section>
  );
}
