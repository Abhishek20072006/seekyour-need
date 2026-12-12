import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  RefreshCw,
  UserX,
  Users,
} from "lucide-react";
import { getAdminWorkerRecords } from "../../lib/auth";

const STATUS_CARDS = [
  {
    key: "all",
    label: "Total workers",
    icon: Users,
    iconStyle: "bg-blue-50 text-blue-700",
  },
  {
    key: "approved",
    label: "Approved",
    icon: CheckCircle2,
    iconStyle: "bg-emerald-50 text-emerald-700",
  },
  {
    key: "pending",
    label: "Pending review",
    icon: Clock3,
    iconStyle: "bg-amber-50 text-amber-700",
  },
  {
    key: "rejected",
    label: "Rejected",
    icon: UserX,
    iconStyle: "bg-rose-50 text-rose-700",
  },
];

function getVerificationStatus(worker) {
  const status = String(worker.verificationStatus || "").toLowerCase();
  if (["pending", "approved", "rejected"].includes(status)) return status;
  return worker.verified === true ? "approved" : "pending";
}

export default function AdminDashboard() {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadWorkers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const records = await getAdminWorkerRecords();
      setWorkers(
        (Array.isArray(records) ? records : []).filter(
          (worker) => worker.role === "worker"
        )
      );
    } catch (err) {
      console.error("Unable to load admin worker records:", err);
      setError(err?.message || "Could not load the dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    getAdminWorkerRecords()
      .then((records) => {
        if (!isMounted) return;
        setWorkers(
          (Array.isArray(records) ? records : []).filter(
            (worker) => worker.role === "worker"
          )
        );
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Unable to load admin worker records:", err);
        setError(err?.message || "Could not load the dashboard data.");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const counts = useMemo(
    () => ({
      all: workers.length,
      approved: workers.filter(
        (worker) => getVerificationStatus(worker) === "approved"
      ).length,
      pending: workers.filter(
        (worker) => getVerificationStatus(worker) === "pending"
      ).length,
      rejected: workers.filter(
        (worker) => getVerificationStatus(worker) === "rejected"
      ).length,
    }),
    [workers]
  );

  const pendingWorkers = workers
    .filter((worker) => getVerificationStatus(worker) === "pending")
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-indigo-600">
            Platform overview
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Admin dashboard
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            A clear view of worker registrations and verification activity.
          </p>
        </div>
        <button
          type="button"
          onClick={loadWorkers}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-wait disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh data
        </button>
      </header>

      {error && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={loadWorkers}
            className="shrink-0 font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      <section
        aria-label="Worker statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {STATUS_CARDS.map(({ key, label, icon: Icon, iconStyle }) => (
          <article
            key={key}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className={`rounded-xl p-3 ${iconStyle}`}>
                <Icon size={21} />
              </span>
              {key === "pending" && counts.pending > 0 && (
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                  Needs review
                </span>
              )}
            </div>
            <p className="mt-5 text-3xl font-extrabold text-slate-900">
              {loading || (error && workers.length === 0) ? "—" : counts[key]}
            </p>
            <p className="mt-1 text-sm text-slate-500">{label}</p>
          </article>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h3 className="font-bold text-slate-900">
              Applications awaiting review
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Review a worker before making their profile available to customers.
            </p>
          </div>
          <Link
            to="/admin/users"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Manage applications <ArrowRight size={16} />
          </Link>
        </div>

        {loading && workers.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading worker applications…
          </div>
        ) : error && workers.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Dashboard data is unavailable. Try refreshing after checking your
            connection and admin permissions.
          </div>
        ) : pendingWorkers.length === 0 ? (
          <div className="p-10 text-center">
            <CheckCircle2 className="mx-auto text-emerald-600" size={32} />
            <p className="mt-3 font-semibold text-slate-800">
              No pending applications
            </p>
            <p className="mt-1 text-sm text-slate-500">
              New worker registrations will appear here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {pendingWorkers.map((worker) => (
              <li
                key={worker.id || worker.userId || worker.email}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 font-bold text-indigo-700">
                    {(worker.name || worker.fullName || "W")
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">
                      {worker.name || worker.fullName || "Unnamed worker"}
                    </p>
                    <p className="truncate text-sm text-slate-500">
                      {worker.profession || worker.category || "Profession not provided"}
                      {worker.email ? ` · ${worker.email}` : ""}
                    </p>
                  </div>
                </div>
                <span className="w-fit rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                  Pending
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
