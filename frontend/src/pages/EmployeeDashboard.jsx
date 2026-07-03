import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import LoadingSpinner from "../components/LoadingSpinner";
import LeaveBalanceRibbon from "../components/LeaveBalanceRibbon";
import { getEmployeeDashboard } from "../api/dashboard";

export default function EmployeeDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getEmployeeDashboard()
      .then(setData)
      .catch(() => setError("Could not load your dashboard. Please try again."));
  }, []);

  return (
    <Layout>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Dashboard</h1>
        <Link
          to="/apply-leave"
          className="rounded-lg bg-lagoon px-4 py-2 text-sm font-semibold text-white hover:bg-lagoon/90"
        >
          Apply for Leave
        </Link>
      </div>

      {error && <p className="rounded-lg bg-coral/10 px-3 py-2 text-sm text-coral">{error}</p>}
      {!data && !error && <LoadingSpinner label="Loading dashboard…" />}

      {data && (
        <>
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total Requests" value={data.total_requests} />
            <StatCard label="Approved" value={data.approved} accent="text-approved" />
            <StatCard label="Pending" value={data.pending} accent="text-amber" />
            <StatCard label="Rejected" value={data.rejected} accent="text-coral" />
          </div>

          <div className="mb-6">
            <LeaveBalanceRibbon used={Math.max(18 - data.leave_balance, 0)} total={18} />
          </div>

          <div className="rounded-xl2 border border-mist bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold">Recent Activity</h2>
            {data.recent_activity.length === 0 ? (
              <p className="text-sm text-slate/60">No leave requests yet. Apply for your first leave above.</p>
            ) : (
              <ul className="divide-y divide-mist">
                {data.recent_activity.map((leave) => (
                  <li key={leave.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium capitalize">{leave.leave_type} leave</p>
                      <p className="text-xs text-slate/50">
                        {leave.start_date} to {leave.end_date}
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
