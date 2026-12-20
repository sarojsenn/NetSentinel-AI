import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import SectionHeader from '../common/SectionHeader.jsx';
import { trafficSeries } from '../../data/dashboardData.js';
import { axis, grid, tooltipProps, legendProps } from './chartStyle.jsx';

export default function TrafficChart() {
  return (
    <section className="panel" aria-label="Network traffic chart">
      <SectionHeader title="Network Traffic" subtitle="Last 24 hours" />
      <div className="h-72 p-3 pr-4">
        <ResponsiveContainer>
          <LineChart data={trafficSeries} margin={{ left: 0, right: 4, top: 8 }}>
            <CartesianGrid {...grid} />
            <XAxis dataKey="time" {...axis} interval={5} label={{ value: 'Time (hh:mm)', position: 'insideBottom', offset: -2, fontSize: 11, fill: 'rgb(var(--muted))' }} height={36} />
            <YAxis {...axis} width={44} label={{ value: 'Mbps', angle: -90, position: 'insideLeft', fontSize: 11, fill: 'rgb(var(--muted))' }} />
            <Tooltip {...tooltipProps} formatter={(v) => `${v} Mbps`} />
            <Legend {...legendProps} />
            <Line name="Incoming" type="monotone" dataKey="incoming" stroke="rgb(var(--in))" strokeWidth={2} dot={false} />
            <Line name="Outgoing" type="monotone" dataKey="outgoing" stroke="rgb(var(--out))" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
