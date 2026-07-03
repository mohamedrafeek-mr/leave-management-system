export default function LeaveBalanceRibbon({ used, total }) {
  const pct = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0;
  return (
    <div className="rounded-xl2 border border-mist bg-white p-5 shadow-sm">
      <div className="mb-2 flex items-baseline justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-slate/60">Leave balance</p>
        <p className="text-sm font-semibold text-ink">
          {Math.max(total - used, 0)} of {total} days left
        </p>
      </div>
      <div className="ribbon-track">
        <div className="ribbon-fill" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 text-xs text-slate/50">{used} days used this year</p>
    </div>
  );
}
