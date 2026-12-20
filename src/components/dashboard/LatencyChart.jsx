import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine } from 'recharts';
import SectionHeader from '../common/SectionHeader.jsx';
import { latencySeries } from '../../data/dashboardData.js';
import { axis, grid, tooltipProps, legendProps } from './chartStyle.jsx';

export default function LatencyChart() {
  return (
    <section className="panel" aria-label="Network latency chart">
      <SectionHeader title="Network Latency" subtitle="Last 24 hours, dashed line marks the 50 ms alert threshold" />
      <div className="h-72 p-3 pr-4">
        <ResponsiveContainer>
          <LineChart data={latencySeries} margin={{ left: 0, right: 4, top: 8 }}>
            <CartesianGrid {...grid} />
            <XAxis dataKey="time" {...axis} interval={5} label={{ value: 'Time (hh:mm)', position: 'insideBottom', offset: -2, fontSize: 11, fill: 'rgb(var(--muted))' }} height={36} />
            <YAxis {...axis} width={44} label={{ value: 'ms', angle: -90, position: 'insideLeft', fontSize: 11, fill: 'rgb(var(--muted))' }} />
            <Tooltip {...tooltipProps} formatter={(v) => `${v} ms`} />
            <Legend {...legendProps} />
            <ReferenceLine y={50} stroke="rgb(var(--bad))" strokeDasharray="5 4" />
            <Line name="Latency" type="monotone" dataKey="latency" stroke="rgb(var(--in))" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
