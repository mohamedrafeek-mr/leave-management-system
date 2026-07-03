import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import LoadingSpinner from "../components/LoadingSpinner";
import Pagination from "../components/Pagination";
import Modal from "../components/Modal";
import { getPendingLeaves, approveLeave, rejectLeave } from "../api/leaves";

export default function PendingApprovals() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [comment, setComment] = useState("");

  const fetchData = () => {
    getPendingLeaves({ page, page_size: 10 })
      .then(setData)
      .catch(() => setError("Could not load pending approvals."));
  };

  useEffect(fetchData, [page]);

  const handleApprove = async (id) => {
    setActionId(id);
    try {
      await approveLeave(id, "");
      fetchData();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not approve this request.");
    } finally {
      setActionId(null);
    }
  };

  const handleReject = async () => {
    if (!comment.trim() || !rejectTarget) return;
    setActionId(rejectTarget);
    try {
      await rejectLeave(rejectTarget, comment.trim());
      setRejectTarget(null);
      setComment("");
      fetchData();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not reject this request.");
    } finally {
      setActionId(null);
    }
  };

  return (
    <Layout>
      <h1 className="mb-6 text-2xl font-semibold">Pending Approvals</h1>

      {error && <p className="mb-4 rounded-lg bg-coral/10 px-3 py-2 text-sm text-coral">{error}</p>}
      {!data && !error && <LoadingSpinner label="Loading pending requests…" />}

      {data && (
        <div className="space-y-4">
          {data.items.length === 0 && (
            <div className="rounded-xl2 border border-mist bg-white p-8 text-center text-slate/50 shadow-sm">
              You're all caught up — no pending requests.
            </div>
          )}

          {data.items.map((leave) => (
            <div key={leave.id} className="rounded-xl2 border border-mist bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{leave.employee_name}</p>
                  <p className="text-xs text-slate/50">{leave.department}</p>
                </div>
                <div className="text-sm text-slate/70">
                  <span className="capitalize font-medium">{leave.leave_type}</span> &middot; {leave.start_date} →{" "}
                  {leave.end_date}
                </div>
              </div>
              <p className="mt-3 text-sm text-slate/70">{leave.reason}</p>
              <div className="mt-4 flex gap-3">
                <Link to={`/leave/${leave.id}`} className="text-sm font-medium text-lagoon hover:underline">
                  View Details
                </Link>
                <button
                  onClick={() => handleApprove(leave.id)}
                  disabled={actionId === leave.id}
                  className="ml-auto rounded-lg bg-approved px-4 py-1.5 text-sm font-semibold text-white hover:bg-approved/90 disabled:opacity-60"
                >
                  Approve
                </button>
                <button
                  onClick={() => setRejectTarget(leave.id)}
                  disabled={actionId === leave.id}
                  className="rounded-lg bg-coral px-4 py-1.5 text-sm font-semibold text-white hover:bg-coral/90 disabled:opacity-60"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}

          <Pagination page={data.page} pageSize={data.page_size} total={data.total} onPageChange={setPage} />
        </div>
      )}

      {rejectTarget && (
        <Modal title="Reject Leave Request" onClose={() => setRejectTarget(null)}>
          <p className="mb-3 text-sm text-slate/60">A comment is required so the employee understands why.</p>
          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="mb-4 w-full rounded-lg border border-mist px-3 py-2 text-sm focus:border-lagoon"
            placeholder="Reason for rejection"
          />
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setRejectTarget(null)}
              className="rounded-lg border border-mist px-4 py-2 text-sm font-medium hover:bg-mist/40"
            >
              Cancel
            </button>
            <button
              onClick={handleReject}
              disabled={!comment.trim()}
              className="rounded-lg bg-coral px-4 py-2 text-sm font-semibold text-white hover:bg-coral/90 disabled:opacity-60"
            >
              Confirm Reject
            </button>
          </div>
        </Modal>
      )}
    </Layout>
  );
}
