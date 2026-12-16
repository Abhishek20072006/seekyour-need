import { useCallback, useEffect, useState } from "react";
import { Flag, RefreshCw } from "lucide-react";
import {
  getAdminServiceReports,
  updateServiceReportStatus,
} from "../../lib/auth";

function getReportStatus(report) {
  return String(report.status || "open").toLowerCase();
}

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

export default function AdminReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setReports(await getAdminServiceReports());
    } catch (err) {
      setError(err?.message || "Unable to load service reports.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    getAdminServiceReports()
      .then((result) => {
        if (isMounted) setReports(result);
      })
      .catch((err) => {
        if (isMounted) setError(err?.message || "Unable to load service reports.");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleStatusChange(report, status) {
    setBusyId(String(report.id));
    setError("");
    setNotice("");

    try {
      const updated = await updateServiceReportStatus(
        report.id,
        status,
        report.reporterRole
      );
      setReports((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      );
      setNotice(status === "resolved" ? "Report marked as resolved." : "Report marked as reviewed.");
    } catch (err) {
      setError(err?.message || "Unable to update the report.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Service reports
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Review reports submitted by customers and workers about service requests.
          </p>
        </div>
        <button
          type="button"
          onClick={loadReports}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </header>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">
          Loading reports…
        </div>
      ) : reports.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Flag size={30} className="mx-auto text-slate-300" />
          <p className="mt-3 font-semibold text-slate-800">No reports yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Customer and worker reports will appear here.
          </p>
        </div>
      ) : (
        <section className="space-y-4" aria-label="Service reports">
          {reports.map((report) => {
            const status = getReportStatus(report);
            const requestId = report.serviceRequestId || report.service_request_id;
            const reporterId =
              report.reporterId ||
              report.worker_id ||
              report.customerId ||
              report.customer_id;
            const reporterRole = report.reporterRole || "customer";
            const isBusy = busyId === String(report.id);

            return (
              <article
                key={report.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start">
                  <div>
                    <p className="flex items-center gap-2 font-bold text-slate-900">
                      <Flag size={17} className="text-rose-600" />
                      {report.reason}
                    </p>
                    <p className="mt-2 break-all text-xs text-slate-500">
                      Request: {requestId || "Unknown"} · {reporterRole}:{" "}
                      {reporterId || "Unknown"}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Submitted {formatDate(report.createdAt || report.created_at)}
                    </p>
                  </div>
                  <span className="w-fit rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold capitalize text-amber-800">
                    {status}
                  </span>
                </div>
                <p className="whitespace-pre-wrap py-4 text-sm leading-6 text-slate-700">
                  {report.description}
                </p>
                {status !== "resolved" && (
                  <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                    {status === "open" && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(report, "reviewed")}
                        disabled={isBusy}
                        className="rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-60"
                      >
                        {isBusy ? "Updating…" : "Mark reviewed"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleStatusChange(report, "resolved")}
                      disabled={isBusy}
                      className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      {isBusy ? "Updating…" : "Resolve report"}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
