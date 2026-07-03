import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { applyLeave } from "../api/leaves";

const LEAVE_TYPES = ["casual", "sick", "earned", "unpaid", "maternity", "paternity"];

export default function ApplyLeave() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    leave_type: "casual",
    start_date: "",
    end_date: "",
    reason: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const validate = () => {
    const next = {};
    if (!form.start_date) next.start_date = "Start date is required.";
    if (!form.end_date) next.end_date = "End date is required.";
    if (form.start_date && form.end_date && form.end_date < form.start_date) {
      next.end_date = "End date must be on or after the start date.";
    }
    if (!form.reason.trim() || form.reason.trim().length < 3) {
      next.reason = "Please provide a brief reason (at least 3 characters).";
    }
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    setServerError("");
    try {
      await applyLeave(form);
      navigate("/leave-history");
    } catch (err) {
      setServerError(err.response?.data?.detail || "Could not submit your leave request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <h1 className="mb-6 text-2xl font-semibold">Apply for Leave</h1>

      <form onSubmit={handleSubmit} noValidate className="max-w-xl space-y-4 rounded-xl2 border border-mist bg-white p-6 shadow-sm">
        <div>
          <label htmlFor="leave_type" className="mb-1 block text-sm font-medium">
            Leave Type
          </label>
          <select
            id="leave_type"
            value={form.leave_type}
            onChange={handleChange("leave_type")}
            className="w-full rounded-lg border border-mist px-3 py-2 text-sm capitalize focus:border-lagoon"
          >
            {LEAVE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="start_date" className="mb-1 block text-sm font-medium">
              Start Date
            </label>
            <input
              id="start_date"
              type="date"
              value={form.start_date}
              onChange={handleChange("start_date")}
              className="w-full rounded-lg border border-mist px-3 py-2 text-sm focus:border-lagoon"
            />
            {errors.start_date && <p className="mt-1 text-xs text-coral">{errors.start_date}</p>}
          </div>
          <div>
            <label htmlFor="end_date" className="mb-1 block text-sm font-medium">
              End Date
            </label>
            <input
              id="end_date"
              type="date"
              value={form.end_date}
              onChange={handleChange("end_date")}
              className="w-full rounded-lg border border-mist px-3 py-2 text-sm focus:border-lagoon"
            />
            {errors.end_date && <p className="mt-1 text-xs text-coral">{errors.end_date}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="reason" className="mb-1 block text-sm font-medium">
            Reason
          </label>
          <textarea
            id="reason"
            rows={4}
            value={form.reason}
            onChange={handleChange("reason")}
            className="w-full rounded-lg border border-mist px-3 py-2 text-sm focus:border-lagoon"
            placeholder="Briefly describe your reason for leave"
          />
          {errors.reason && <p className="mt-1 text-xs text-coral">{errors.reason}</p>}
        </div>

        {serverError && <p className="rounded-lg bg-coral/10 px-3 py-2 text-sm text-coral">{serverError}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-lagoon px-5 py-2.5 text-sm font-semibold text-white hover:bg-lagoon/90 disabled:opacity-60"
        >
          {submitting ? "Submitting…" : "Submit Request"}
        </button>
      </form>
    </Layout>
  );
}
