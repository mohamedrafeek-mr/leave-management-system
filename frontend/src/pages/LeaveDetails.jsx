import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "../components/Layout";
import StatusBadge from "../components/StatusBadge";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import { getLeave, updateLeave, approveLeave, rejectLeave } from "../api/leaves";

export default function LeaveDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isManager = user?.role === "manager";

  const [leave, setLeave] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const load = () => {
    getLeave(id)
      .then((data) => {
        setLeave(data);
        setForm({
          leave_type: data.leave_type,
          start_date: data.start_date,
          end_date: data.end_date,
          reason: data.reason,
        });
      })
      .catch(() => setError("Could not load this leave request."));
  };

  useEffect(load, [id]);

  const isOwner = leave && user && leave.employee_id === user.id;
  const canEdit = isOwner && leave?.status === "pending";

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const updated = await updateLeave(id, form);
      setLeave(updated);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not save changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async () => {
    setActionLoading(true);
    try {
      await approveLeave(id, "");
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not approve this request.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!comment.trim()) return;
    setActionLoading(true);
    try {
      await rejectLeave(id, comment.trim());
      setRejectModalOpen(false);
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not reject this request.");
    } finally {
      setActionLoading(false);
    }
  };

  if (!leave && !error) {
    return (
      <Layout>
        <LoadingSpinner label="Loading leave request…" />
      </Layout>
    );
  }

  return (
    <Layout>
      <button onClick={() => navigate(-1)} className="mb-4 text-sm font-medium text-lagoon hover:underline">
        ← Back
      </button>

      {error && <p className="mb-4 rounded-lg bg-coral/10 px-3 py-2 text-sm text-coral">{error}</p>}

      {leave && (
        <div className="max-w-2xl rounded-xl2 border border-mist bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-xl font-semibold capitalize">{leave.leave_type} Leave</h1>
            <StatusBadge status={leave.status} />
          </div>

          {isManager && (
            <p className="mb-4 text-sm text-slate/60">
              Requested by <span className="font-medium text-slate">{leave.employee_name}</span> ({leave.department})
            </p>
          )}

          {!editing ? (
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-slate/50">Start Date</dt>
                <dd className="font-medium">{leave.start_date}</dd>
              </div>
              <div>
                <dt className="text-slate/50">End Date</dt>
                <dd className="font-medium">{leave.end_date}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate/50">Reason</dt>
                <dd className="font-medium">{leave.reason}</dd>
              </div>
              {leave.manager_comments && (
                <div className="col-span-2">
                  <dt className="text-slate/50">Manager Comments</dt>
                  <dd className="font-medium">{leave.manager_comments}</dd>
                </div>
              )}
            </dl>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">Start Date</label>
                  <input
                    type="date"
                    value={form.start_date}
                    onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                    className="w-full rounded-lg border border-mist px-3 py-2 text-sm focus:border-lagoon"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">End Date</label>
                  <input
                    type="date"
                    value={form.end_date}
                    onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                    className="w-full rounded-lg border border-mist px-3 py-2 text-sm focus:border-lagoon"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Reason</label>
                <textarea
                  rows={3}
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  className="w-full rounded-lg border border-mist px-3 py-2 text-sm focus:border-lagoon"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-lagoon px-4 py-2 text-sm font-semibold text-white hover:bg-lagoon/90 disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-lg border border-mist px-4 py-2 text-sm font-medium hover:bg-mist/40"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {!editing && (
            <div className="mt-6 flex gap-3">
              {canEdit && (
                <button
                  onClick={() => setEditing(true)}
                  className="rounded-lg border border-mist px-4 py-2 text-sm font-medium hover:bg-mist/40"
                >
                  Edit Request
                </button>
              )}
              {isManager && leave.status === "pending" && (
                <>
                  <button
                    onClick={handleApprove}
                    disabled={actionLoading}
                    className="rounded-lg bg-approved px-4 py-2 text-sm font-semibold text-white hover:bg-approved/90 disabled:opacity-60"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => setRejectModalOpen(true)}
                    disabled={actionLoading}
                    className="rounded-lg bg-coral px-4 py-2 text-sm font-semibold text-white hover:bg-coral/90 disabled:opacity-60"
                  >
                    Reject
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {rejectModalOpen && (
        <Modal title="Reject Leave Request" onClose={() => setRejectModalOpen(false)}>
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
              onClick={() => setRejectModalOpen(false)}
              className="rounded-lg border border-mist px-4 py-2 text-sm font-medium hover:bg-mist/40"
            >
              Cancel
            </button>
            <button
              onClick={handleReject}
              disabled={!comment.trim() || actionLoading}
              className="rounded-lg bg-coral px-4 py-2 text-sm font-semibold text-white hover:bg-coral/90 disabled:opacity-60"
            >
              {actionLoading ? "Rejecting…" : "Confirm Reject"}
            </button>
          </div>
        </Modal>
      )}
    </Layout>
  );
}
