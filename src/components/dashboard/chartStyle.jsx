// Shared chart styling so every chart looks the same.
export const axis = { stroke: 'rgb(var(--muted))', fontSize: 11, tickLine: false, axisLine: { stroke: 'rgb(var(--line))' } };
export const grid = { stroke: 'rgb(var(--line))', strokeDasharray: '3 3', vertical: false };
export const tooltipProps = {
  contentStyle: { background: 'rgb(var(--surface))', border: '1px solid rgb(var(--line))', borderRadius: 4, fontSize: 12, color: 'rgb(var(--ink))' },
  labelStyle: { color: 'rgb(var(--muted))' },
};
export const legendProps = { iconType: 'plainline', wrapperStyle: { fontSize: 12, paddingTop: 8 } };
