export default function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between gap-3 px-4 py-3 border-b border-line">
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
