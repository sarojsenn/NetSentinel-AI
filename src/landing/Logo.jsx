export default function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true">
      <rect width="34" height="34" rx="7" fill="#6FF2B6" />
      <g stroke="#131515" strokeWidth="1.6" fill="none"><path d="M17 17 8 9M17 17l10-7M17 17l-6 10M17 17l9 8" /></g>
      <circle cx="17" cy="17" r="3.8" fill="#131515" />
      {[[8, 9], [27, 10], [11, 27], [26, 25]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.3" fill="#131515" />)}
    </svg>
  );
}
