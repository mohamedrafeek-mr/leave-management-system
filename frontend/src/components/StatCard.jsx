export default function StatCard({ label, value, accent = "text-ink" }) {
  return (
    <div className="rounded-xl2 border border-mist bg-white p-5 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate/60">{label}</p>
      <p className={`mt-2 font-display text-3xl font-semibold ${accent}`}>{value}</p>
    </div>
  );
}
