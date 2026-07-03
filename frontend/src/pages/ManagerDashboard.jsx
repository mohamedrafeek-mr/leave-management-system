import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import LoadingSpinner from "../components/LoadingSpinner";
import { getManagerDashboard } from "../api/dashboard";

export default function ManagerDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getManagerDashboard()
      .then(setData)
      .catch(() => setError("Could not load the dashboard. Please try again."));
  }, []);

  return (
    <Layout>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Manager Dashboard</h1>
        <Link
          to="/manager/pending-approvals"
          className="rounded-lg bg-lagoon px-4 py-2 text-sm font-semibold text-white hover:bg-lagoon/90"
        >
          Review Pending Approvals
        </Link>
      </div>

      {error && <p className="rounded-lg bg-coral/10 px-3 py-2 text-sm text-coral">{error}</p>}
      {!data && !error && <LoadingSpinner label="Loading dashboard…" />}

      {data && (
        <>
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total Employees" value={data.total_employees} />
            <StatCard label="Pending Approvals" value={data.pending_approvals} accent="text-amber" />
            <StatCard label="Approved" value={data.approved} accent="text-approved" />
            <StatCard label="Rejected" value={data.rejected} accent="text-coral" />
          </div>

          <div className="rounded-xl2 border border-mist bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold">Recent Activity</h2>
            {data.recent_activity.length === 0 ? (
              <p className="text-sm text-slate/60">No leave activity yet.</p>
            ) : (
              <ul className="divide-y divide-mist">
                {data.recent_activity.map((leave) => (
                  <li key={leave.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium">{leave.employee_name}</p>
                      <p className="text-xs text-slate/50 capitalize">
                        {leave.leave_type} &middot; {leave.start_date} to {leave.end_date}
                      </p>
                    </div>
                    <StatusBadge status={leave.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}
