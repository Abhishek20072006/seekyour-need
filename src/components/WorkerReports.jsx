import { useEffect, useMemo, useState } from "react";
import { Flag, Send } from "lucide-react";
import {
  getWorkerServiceReports,
  submitWorkerServiceReport,
} from "../lib/auth";

const REPORT_REASONS = [
  "Payment issue",
  "Customer conduct",
  "Safety concern",
  "Service quality",
  "Other",
];

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";

function formatDate(value) {
  if (!value) return "Unknown date";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

export default function WorkerReports({ workerId, jobs }) {
  const [reports, setReports] = useState([]);
  const [requestId, setRequestId] = useState("");
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    getWorkerServiceReports(workerId)
      .then((result) => {
        if (active) setReports(result);
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load your reports.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [workerId]);

  const reportedBookingIds = useMemo(
    () => new Set(reports.map((report) => String(report.serviceRequestId))),
    [reports]
  );
  const reportableJobs = jobs.filter(
    (job) => !reportedBookingIds.has(String(job.id))
  );
  const selectedRequestId =
    requestId || (reportableJobs[0] ? String(reportableJobs[0].id) : "");

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const report = await submitWorkerServiceReport(
        selectedRequestId,
        reason,
        description
      );
      setReports((current) => [report, ...current]);
      setDescription("");
      setRequestId("");
      setNotice("Your report was sent to the admin team.");
    } catch (err) {
      setError(err.message || "Unable to submit your report.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-6">
      <header>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Report an issue
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Send a booking-related concern privately to the admin team. Your report status will be shown here.
        </p>
      </header>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          {notice}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h3 className="font-bold text-slate-900">Submit a report</h3>
        {reportableJobs.length === 0 ? (
          <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
            {jobs.length === 0
              ? "You need an assigned booking before submitting a report."
              : "You have already submitted reports for all your bookings."}
          </p>
        ) : (
          <>
            <label className="mt-4 block text-sm font-semibold text-slate-700">
              Booking
              <select
                value={selectedRequestId}
                onChange={(event) => setRequestId(event.target.value)}
                className={inputClass}
                required
              >
                {reportableJobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.serviceName || "Service booking"} · {job.id}
                  </option>
                ))}
              </select>
            </label>

            <label className="mt-4 block text-sm font-semibold text-slate-700">
              Reason
              <select
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className={inputClass}
                required
              >
                {REPORT_REASONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="mt-4 block text-sm font-semibold text-slate-700">
              Details
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className={inputClass}
                maxLength={1000}
                rows={4}
                required
                placeholder="Describe the issue and any steps already taken."
              />
            </label>
            <p className="mt-1 text-right text-xs text-slate-500">
              {description.length}/1000
            </p>
            <button
              type="submit"
              disabled={busy}
              className="mt-3 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Send size={16} />
              {busy ? "Sending…" : "Send report"}
            </button>
          </>
        )}
      </form>

      <section className="space-y-3" aria-label="Your submitted reports">
        <h3 className="font-bold text-slate-900">Your reports</h3>
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading your reports…
          </div>
        ) : reports.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            You have not submitted any reports.
          </div>
        ) : (
          reports.map((report) => (
            <article
              key={report.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 font-semibold text-slate-900">
                    <Flag size={16} className="text-rose-600" />
                    {report.reason}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Booking {report.serviceRequestId}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Submitted {formatDate(report.createdAt || report.created_at)}
                  </p>
                </div>
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold capitalize text-amber-800">
                  {report.status || "open"}
                </span>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                {report.description}
              </p>
            </article>
          ))
        )}
      </section>
    </section>
  );
}
