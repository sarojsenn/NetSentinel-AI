const tones = {
  ok: 'text-ok border-ok/40 bg-ok/10', warn: 'text-outbound border-outbound/40 bg-outbound/10',
  bad: 'text-bad border-bad/40 bg-bad/10', idle: 'text-muted border-line bg-transparent',
};
const map = { Success: 'ok', Resolved: 'ok', Online: 'ok', Ready: 'ok', Available: 'ok', Healthy: 'ok', Warning: 'warn', Medium: 'warn', Investigating: 'warn',
  High: 'bad', Open: 'bad', Info: 'idle', Low: 'idle', Idle: 'idle' };

export default function StatusBadge({ label, tone }) {
  const t = tone || map[label] || 'idle';
  return <span className={`inline-block px-2 py-0.5 text-xs font-medium border rounded-sm whitespace-nowrap ${tones[t]}`}>{label}</span>;
}
