import SectionHeader from '../common/SectionHeader.jsx';
import { components } from '../../data/dashboardData.js';

export default function ComponentStatus() {
  return (
    <section className="panel h-full" aria-label="System components status">
      <SectionHeader title="System Components" subtitle="Mock statuses, no backend connected" />
      <ul className="divide-y divide-line">
        {components.map((c) => (
          <li key={c.name} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
            <span>{c.name}</span>
            <span className="flex items-center gap-2 text-muted">
              <span className={`w-2 h-2 rounded-full ${c.tone === 'ok' ? 'bg-ok' : 'bg-muted'}`} />{c.status}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
