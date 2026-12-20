import { Search } from 'lucide-react';
import SectionHeader from '../common/SectionHeader.jsx';
import { insight } from '../../data/dashboardData.js';

export default function AIInsights() {
  const rows = [['Detection Model', insight.model], ['Category', insight.category], ['Window', insight.window], ['Anomaly score (illustrative output)', insight.score]];
  return (
    <section className="panel h-full" aria-label="AI system insights">
      <SectionHeader title="AI System Insights" subtitle="Sample diagnostic summary, not live model output" />
      <div className="p-4 border-l-4 border-outbound m-4 bg-outbound/5 text-sm">{insight.summary}</div>
      <dl className="grid sm:grid-cols-2 gap-x-6 px-4 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 py-2 border-b border-line"><dt className="text-muted">{k}</dt><dd className="font-medium text-right">{v}</dd></div>
        ))}
      </dl>
      <div className="p-4"><button className="btn btn-primary"><Search size={15} /> Investigate with AI</button></div>
    </section>
  );
}
