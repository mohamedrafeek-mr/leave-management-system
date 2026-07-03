import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
      <p className="font-display text-6xl font-bold text-ink">404</p>
      <p className="mt-2 text-lg text-slate/70">This page took unplanned leave.</p>
      <p className="mt-1 text-sm text-slate/50">The page you're looking for doesn't exist or has moved.</p>
      <Link
        to="/"
        className="mt-6 rounded-lg bg-lagoon px-5 py-2.5 text-sm font-semibold text-white hover:bg-lagoon/90"
      >
        Back to Home
      </Link>
    </div>
  );
}
