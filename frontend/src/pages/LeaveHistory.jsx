import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import StatusBadge from "../components/StatusBadge";
import LoadingSpinner from "../components/LoadingSpinner";
import Pagination from "../components/Pagination";
import { useAuth } from "../context/AuthContext";
import { getLeaves, cancelLeave } from "../api/leaves";

const LEAVE_TYPES = ["casual", "sick", "earned", "unpaid", "maternity", "paternity"];
const STATUSES = ["pending", "approved", "rejected", "cancelled"];

export default function LeaveHistory() {
  const { user } = useAuth();
  const isManager = user?.role === "manager";

  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [leaveType, setLeaveType] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const fetchLeaves = () => {
    getLeaves({
      search: search || undefined,
      status: status || undefined,
      leave_type: leaveType || undefined,
      page,
      page_size: 10,
    })
      .then(setData)
      .catch(() => setError("Could not load leave history."));
  };

  useEffect(() => {
    fetchLeaves();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, leaveType, page]);

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this pending leave request?")) return;
    setCancellingId(id);
    try {
      await cancelLeave(id);
      fetchLeaves();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not cancel this request.");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <Layout>
      <h1 className="mb-6 text-2xl font-semibold">{isManager ? "All Leave Requests" : "My Leave History"}</h1>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          placeholder={isManager ? "Search by employee or reason" : "Search by reason"}
          className="w-64 rounded-lg border border-mist px-3 py-2 text-sm focus:border-lagoon"
          aria-label="Search leave records"
        />
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="rounded-lg border border-mist px-3 py-2 text-sm capitalize focus:border-lagoon"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={leaveType}
          onChange={(e) => {
            setPage(1);
            setLeaveType(e.target.value);
          }}
          className="rounded-lg border border-mist px-3 py-2 text-sm capitalize focus:border-lagoon"
          aria-label="Filter by leave type"
        >
          <option value="">All types</option>
          {LEAVE_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="mb-4 rounded-lg bg-coral/10 px-3 py-2 text-sm text-coral">{error}</p>}
      {!data && !error && <LoadingSpinner label="Loading leave records…" />}

      {data && (
        <div className="overflow-hidden rounded-xl2 border border-mist bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-canvas text-xs uppercase tracking-wide text-slate/60">
              <tr>
                {isManager && <th className="px-4 py-3">Employee</th>}
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Dates</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist">
              {data.items.length === 0 && (
                <tr>
                  <td colSpan={isManager ? 5 : 4} className="px-4 py-8 text-center text-slate/50">
                    No leave requests found.
                  </td>
                </tr>
              )}
              {data.items.map((leave) => (
                <tr key={leave.id}>
                  {isManager && <td className="px-4 py-3">{leave.employee_name}</td>}
                  <td className="px-4 py-3 capitalize">{leave.leave_type}</td>
                  <td className="px-4 py-3">
                    {leave.start_date} → {leave.end_date}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={leave.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-3">
                      <Link
                        to={`/leave/${leave.id}`}
                        className="font-medium text-lagoon hover:underline"
                      >
                        View
                      </Link>
                      {!isManager && leave.status === "pending" && (
                        <button
                          onClick={() => handleCancel(leave.id)}
                          disabled={cancellingId === leave.id}
                          className="font-medium text-coral hover:underline disabled:opacity-50"
                        >
                          {cancellingId === leave.id ? "Cancelling…" : "Cancel"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-4 pb-4">
            <Pagination page={data.page} pageSize={data.page_size} total={data.total} onPageChange={setPage} />
          </div>
        </div>
      )}
    </Layout>
  );
}
