import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const employeeLinks = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/apply-leave", label: "Apply Leave" },
  { to: "/leave-history", label: "Leave History" },
  { to: "/profile", label: "Profile" },
];

const managerLinks = [
  { to: "/manager/dashboard", label: "Dashboard" },
  { to: "/manager/pending-approvals", label: "Pending Approvals" },
  { to: "/manager/leave-history", label: "All Leave Requests" },
  { to: "/profile", label: "Profile" },
];

export default function Sidebar() {
  const { user } = useAuth();
  const links = user?.role === "manager" ? managerLinks : employeeLinks;

  return (
    <aside className="hidden w-60 shrink-0 border-r border-mist bg-white px-4 py-6 md:block">
      <div className="mb-8 px-2">
        <p className="font-display text-lg font-semibold text-ink">LeaveTrack</p>
        <p className="text-xs text-slate/50">Employee Leave Management</p>
      </div>
      <nav className="flex flex-col gap-1" aria-label="Primary">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive ? "bg-lagoon/10 text-lagoon" : "text-slate/70 hover:bg-mist/50"
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
