import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  BriefcaseBusiness,
  Mail,
  Phone,
} from "lucide-react";

import {
  getAdminWorkerRecords,
  getWorkerLicenseSignedUrl,
  setWorkerVerification,
  getCurrentUser,
} from "../../lib/auth";

const STATUS_OPTIONS = [
  "all",
  "pending",
  "approved",
  "rejected",
];

function normalizeStatus(worker) {
  const status = String(worker.verificationStatus || "").toLowerCase();

  if (["pending", "approved", "rejected"].includes(status)) {
    return status;
  }

  return worker.verified === true ? "approved" : "pending";
}

function StatusBadge({ status }) {
  const styles = {
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    rejected: "bg-red-50 text-red-700 ring-red-200",
  };

  const icons = {
    pending: <Clock size={14} />,
    approved: <CheckCircle2 size={14} />,
    rejected: <XCircle size={14} />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ring-1 ring-inset ${
        styles[status] || styles.pending
      }`}
    >
      {icons[status] || icons.pending}
      {status}
    </span>
  );
}

export default function AdminUsers() {
  const [workers, setWorkers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [licenseBusyId, setLicenseBusyId] = useState("");
  const [licenseUrls, setLicenseUrls] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const currentUser = getCurrentUser();
  const isAdmin = currentUser?.role === "admin";

  const loadWorkers = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError("");

    try {
      const records = await getAdminWorkerRecords();

      const allWorkers = (Array.isArray(records) ? records : [])
        .filter((worker) => worker.role === "worker")
        .map((worker) => ({
          ...worker,
          verificationStatus: normalizeStatus(worker),
        }));

      setWorkers(allWorkers);
    } catch (err) {
      console.error("Unable to load worker applications:", err);
      setError("Could not load worker applications. Please refresh.");
      setWorkers([]);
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
          (Array.isArray(records) ? records : [])
            .filter((worker) => worker.role === "worker")
            .map((worker) => ({
              ...worker,
              verificationStatus: normalizeStatus(worker),
            }))
        );
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Unable to load worker applications:", err);
        setError(err.message || "Could not load worker applications.");
        setWorkers([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    const refresh = () => loadWorkers();

    window.addEventListener("seekyourneed-workers-updated", refresh);
    window.addEventListener("seekyourneed-auth-change", refresh);
    window.addEventListener("storage", refresh);

    return () => {
      isMounted = false;
      window.removeEventListener("seekyourneed-workers-updated", refresh);
      window.removeEventListener("seekyourneed-auth-change", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [loadWorkers]);

  const counts = useMemo(() => {
    return {
      all: workers.length,
      pending: workers.filter(
        (worker) => worker.verificationStatus === "pending"
      ).length,
      approved: workers.filter(
        (worker) => worker.verificationStatus === "approved"
      ).length,
      rejected: workers.filter(
        (worker) => worker.verificationStatus === "rejected"
      ).length,
    };
  }, [workers]);

  const filteredWorkers = useMemo(() => {
    const term = search.trim().toLowerCase();

    return workers.filter((worker) => {
      const matchesStatus =
        statusFilter === "all" ||
        worker.verificationStatus === statusFilter;

      const searchableText = [
        worker.name,
        worker.fullName,
        worker.email,
        worker.profession,
        worker.category,
        worker.location,
        worker.phone,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesStatus && searchableText.includes(term);
    });
  }, [workers, search, statusFilter]);

  async function updateStatus(worker, newStatus) {
    if (!isAdmin) {
      setError(
        "You must be logged in with an admin account to verify workers."
      );
      setSuccess("");
      return;
    }

    const workerId = worker.userId || worker.id;

    if (!workerId) {
      setError("This application has no worker ID and cannot be updated.");
      return;
    }

    const actionText = {
      approved: "approve",
      rejected: "reject",
      pending: "reset to pending",
    }[newStatus];

    const confirmed = window.confirm(
      `Are you sure you want to ${actionText} ${worker.name || "this worker"}?`
    );

    if (!confirmed) return;

    setUpdatingId(String(workerId));
    setError("");
    setSuccess("");

    try {
      await setWorkerVerification(workerId, newStatus);

      setSuccess(
        `${worker.name || "Worker"}'s application was ${newStatus}.`
      );

      await loadWorkers();
    } catch (err) {
      console.error("Verification update failed:", err);
      setError(
        err?.message ||
          "Could not update the application. Check that you are logged in as admin."
      );
    } finally {
      setUpdatingId("");
    }
  }

  async function createLicenseLink(worker) {
    const workerId = String(worker.userId || worker.id || "");
    setLicenseBusyId(workerId);
    setError("");

    try {
      const url = await getWorkerLicenseSignedUrl(workerId);
      setLicenseUrls((current) => ({ ...current, [workerId]: url }));
    } catch (err) {
      setError(err?.message || "Unable to open the worker license.");
    } finally {
      setLicenseBusyId("");
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Worker applications
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Review worker profiles and approve or reject registrations.
          </p>
        </div>
        <button
          type="button"
          onClick={loadWorkers}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-100 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh applications
        </button>
      </header>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
          >
            {success}
          </div>
        )}

        <section className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STATUS_OPTIONS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:border-indigo-300 ${
                statusFilter === status
                  ? "border-indigo-500 ring-2 ring-indigo-100"
                  : "border-slate-200"
              }`}
            >
              <p className="text-sm font-medium capitalize text-slate-500">
                {status === "all" ? "All applications" : status}
              </p>

              <p className="mt-2 text-3xl font-extrabold text-slate-900">
                {counts[status]}
              </p>
            </button>
          ))}
        </section>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, email, profession, phone or location"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            />
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
            <h2 className="font-bold text-slate-900">
              Worker Applications
            </h2>

            <p className="text-sm text-slate-500">
              Showing {filteredWorkers.length} of {workers.length}
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-500">
              Loading applications...
            </div>
          ) : filteredWorkers.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Users
                size={38}
                className="mx-auto mb-4 text-slate-300"
              />

              <h3 className="text-lg font-bold text-slate-800">
                {workers.length === 0
                  ? "No worker applications found"
                  : "No matching applications"}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {workers.length === 0
                  ? "Register a worker account, then refresh this page. The application should appear as Pending."
                  : "Try a different search or status filter."}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 p-4 sm:p-5">
              {filteredWorkers.map((worker) => {
                const workerId = String(worker.userId || worker.id || "");
                const isUpdating = updatingId === workerId;
                const status = worker.verificationStatus;

                return (
                  <article
                    key={workerId || worker.email}
                    className="rounded-2xl border border-slate-200 p-4 transition hover:border-slate-300 sm:p-5"
                  >
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex min-w-0 gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-lg font-extrabold text-indigo-700">
                          {(worker.name || "W")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-3">
                            <h3 className="break-words text-lg font-bold text-slate-900">
                              {worker.name || "Unnamed worker"}
                            </h3>

                            <StatusBadge status={status} />
                          </div>

                          <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                            <p className="flex min-w-0 items-center gap-2">
                              <Mail
                                size={15}
                                className="shrink-0 text-slate-400"
                              />
                              <span className="break-all">
                                {worker.email || "Email not provided"}
                              </span>
                            </p>

                            <p className="flex items-center gap-2">
                              <BriefcaseBusiness
                                size={15}
                                className="shrink-0 text-slate-400"
                              />
                              <span>
                                {worker.profession ||
                                  worker.category ||
                                  "Profession not provided"}
                              </span>
                            </p>

                            <p className="flex items-center gap-2">
                              <MapPin
                                size={15}
                                className="shrink-0 text-slate-400"
                              />
                              <span>
                                {worker.location || "Location not provided"}
                              </span>
                            </p>

                            <p className="flex items-center gap-2">
                              <Phone
                                size={15}
                                className="shrink-0 text-slate-400"
                              />
                              <span>
                                {worker.phone || "Phone not provided"}
                              </span>
                            </p>
                          </div>

                          {worker.experience !== undefined && (
                            <p className="mt-3 text-sm text-slate-500">
                              Experience: {worker.experience || 0} years
                            </p>
                          )}

                          {worker.description && (
                            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                              {worker.description}
                            </p>
                          )}

                          {worker.createdAt && (
                            <p className="mt-3 text-xs text-slate-400">
                              Registered:{" "}
                              {new Date(worker.createdAt).toLocaleDateString()}
                            </p>
                          )}

                          <div className="mt-4 flex flex-wrap items-center gap-3">
                            {worker.hasLicense ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => createLicenseLink(worker)}
                                  disabled={licenseBusyId === workerId}
                                  className="rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 disabled:cursor-wait disabled:opacity-60"
                                >
                                  {licenseBusyId === workerId
                                    ? "Preparing secure link..."
                                    : "View labour license"}
                                </button>
                                {licenseUrls[workerId] && (
                                  <a
                                    href={licenseUrls[workerId]}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-sm font-semibold text-indigo-700 underline underline-offset-2"
                                  >
                                    Open license
                                  </a>
                                )}
                              </>
                            ) : (
                              <span className="text-sm font-medium text-amber-700">
                                Labour license not uploaded
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap gap-2 lg:max-w-64 lg:justify-end">
                        {status !== "approved" && (
                          <button
                            type="button"
                            disabled={isUpdating || !isAdmin || !worker.hasLicense}
                            onClick={() => updateStatus(worker, "approved")}
                            title={!worker.hasLicense ? "A labour license is required before approval." : undefined}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <CheckCircle2 size={16} />
                            Approve
                          </button>
                        )}

                        {status !== "rejected" && (
                          <button
                            type="button"
                            disabled={isUpdating || !isAdmin}
                            onClick={() => updateStatus(worker, "rejected")}
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <XCircle size={16} />
                            Reject
                          </button>
                        )}

                        {status !== "pending" && (
                          <button
                            type="button"
                            disabled={isUpdating || !isAdmin}
                            onClick={() => updateStatus(worker, "pending")}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>

                    {isUpdating && (
                      <p className="mt-3 text-sm text-slate-500">
                        Updating application...
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
    </div>
  );
}