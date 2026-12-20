import SectionHeader from '../common/SectionHeader.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import { activity } from '../../data/dashboardData.js';

export default function RecentActivity() {
  return (
    <section className="panel h-full" aria-label="Recent network activity">
      <SectionHeader title="Recent Network Activity" />
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[460px]">
          <thead><tr className="text-left text-xs text-muted border-b border-line">
            {['Time', 'Event', 'Interface', 'Status'].map((h) => <th key={h} className="px-4 py-2 font-medium">{h}</th>)}
          </tr></thead>
          <tbody>
            {activity.map((r) => (
              <tr key={r.time} className="border-b border-line last:border-0 hover:bg-ink/[0.03]">
                <td className="px-4 py-2.5 text-muted whitespace-nowrap">{r.time}</td>
                <td className="px-4 py-2.5">{r.event}</td>
                <td className="px-4 py-2.5 font-medium">{r.iface}</td>
                <td className="px-4 py-2.5"><StatusBadge label={r.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
