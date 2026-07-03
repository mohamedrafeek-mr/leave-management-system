export default function LoadingSpinner({ label = "Loading…", fullScreen = false }) {
  const content = (
    <div className="flex flex-col items-center gap-3 py-10" role="status" aria-live="polite">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-mist border-t-lagoon" />
      <span className="text-sm text-slate/70">{label}</span>
    </div>
  );

  if (fullScreen) {
    return <div className="flex min-h-screen items-center justify-center bg-canvas">{content}</div>;
  }
  return content;
}
