import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function MetricCard({ name, value, unit, change, goodWhen, icon: Icon, spark }) {
  const up = change > 0;
  const good = (goodWhen === 'up') === up;
  const color = good ? 'text-ok' : 'text-outbound';
  const Arrow = up ? ArrowUpRight : ArrowDownRight;
  const data = spark.map((v, i) => ({ i, v }));

  return (
    <div className="panel p-4 h-full">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>{name}</span><Icon size={16} />
      </div>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="text-2xl sm:text-3xl font-bold tracking-tight">{value}</span>
        <span className="text-sm text-muted">{unit}</span>
      </div>
      <div className="flex items-end justify-between mt-2 gap-2">
        <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${color}`}>
          <Arrow size={14} />{up ? '+' : ''}{change}% <span className="text-muted font-normal ml-1 hidden sm:inline">vs yesterday</span>
        </span>
        <div className="w-16 h-8 shrink-0">
          <ResponsiveContainer><LineChart data={data}><YAxis hide domain={['dataMin', 'dataMax']} />
            <Line type="monotone" dataKey="v" stroke="rgb(var(--in))" strokeWidth={1.5} dot={false} isAnimationActive={false} /></LineChart></ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
