import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <header className="flex items-center justify-between border-b border-mist bg-white px-6 py-4">
      <div>
        <p className="text-sm text-slate/50">Welcome back,</p>
        <p className="font-display text-base font-semibold text-ink">{user?.name}</p>
      </div>
      <div className="flex items-center gap-3">
        <span className="rounded-full bg-mist px-3 py-1 text-xs font-medium capitalize text-slate/70">
          {user?.role}
        </span>
        <button
          onClick={handleLogout}
          className="rounded-lg border border-mist px-3 py-1.5 text-sm font-medium text-slate hover:bg-mist/50"
        >
          Log out
        </button>
      </div>
    </header>
  );
}
