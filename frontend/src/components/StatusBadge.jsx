const STYLES = {
  pending: "bg-amber/15 text-amber border border-amber/30",
  approved: "bg-approved/15 text-approved border border-approved/30",
  rejected: "bg-coral/15 text-coral border border-coral/30",
  cancelled: "bg-mist text-slate/60 border border-mist",
};

export default function StatusBadge({ status }) {
  const style = STYLES[status] || STYLES.cancelled;
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ${style}`}>
      {status}
    </span>
  );
}
