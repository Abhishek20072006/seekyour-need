import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CreditCard,
  IndianRupee,
  RefreshCw,
  Search,
} from "lucide-react";
import {
  getAdminServiceRequests,
  markAdminPaymentReceived,
  confirmWorkerCommission,
  markWorkerCommissionNotReceived,
} from "../../lib/auth";

const BOOKING_FILTERS = ["All", "Pending", "Accepted", "In Progress", "Completed", "Cancelled", "Rejected"];

function statusStyle(status) {
  if (status === "Completed") return "bg-emerald-50 text-emerald-700";
  if (status === "Cancelled" || status === "Rejected") return "bg-rose-50 text-rose-700";
  if (status === "In Progress") return "bg-blue-50 text-blue-700";
  if (status === "Accepted") return "bg-indigo-50 text-indigo-700";
  return "bg-amber-50 text-amber-700";
}

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setBookings(await getAdminServiceRequests());
    } catch (err) {
      console.error("Unable to load admin bookings:", err);
      setError(err.message || "Could not load bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    getAdminServiceRequests()
      .then((records) => {
        if (isMounted) setBookings(records);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Unable to load admin bookings:", err);
        setError(err.message || "Could not load bookings.");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredBookings = useMemo(() => {
    const term = search.trim().toLowerCase();
    return bookings.filter((booking) => {
      const matchesStatus = filter === "All" || (booking.status || "Pending") === filter;
      const haystack = [
        booking.id,
        booking.customerName,
        booking.customerEmail,
        booking.customerPhone,
        booking.serviceAddress,
        booking.workerName,
        booking.serviceName,
        booking.paymentMethod,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchesStatus && haystack.includes(term);
    });
  }, [bookings, filter, search]);

  async function handleMarkPaid(booking) {
    if (!window.confirm(
      `Confirm that offline ${booking.paymentMethod || "cash/UPI"} payment was received for this completed booking?`
    )) return;

    setBusyId(String(booking.id));
    setError("");
    setNotice("");
    try {
      const updated = await markAdminPaymentReceived(booking.id);
      setBookings((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      );
      setNotice(`Payment recorded for ${booking.serviceName || "booking"} #${booking.id}.`);
    } catch (err) {
      setError(err.message || "Could not update payment status.");
    } finally {
      setBusyId("");
    }
  }

  async function handleConfirmCommission(booking) {
    if (!window.confirm(
      `Confirm that ${booking.workerName || "the worker"} paid the 5% commission of ₹${Number(booking.workerCommissionAmount || 0).toLocaleString("en-IN")} for this booking?`
    )) return;

    setBusyId(String(booking.id));
    setError("");
    setNotice("");
    try {
      const updated = await confirmWorkerCommission(booking.id);
      setBookings((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      );
      setNotice(`Worker commission verified for ${booking.workerName || "worker"}.`);
    } catch (err) {
      setError(err.message || "Could not verify worker commission.");
    } finally {
      setBusyId("");
    }
  }

  async function handleRejectCommission(booking) {
    if (!window.confirm(
      `Mark this ${booking.workerName || "worker"} payment as not received? They will need to pay again and resubmit a reference.`
    )) return;

    setBusyId(String(booking.id));
    setError("");
    setNotice("");
    try {
      const updated = await markWorkerCommissionNotReceived(booking.id);
      setBookings((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      );
      setNotice(`Commission payment marked not received for ${booking.workerName || "worker"}.`);
    } catch (err) {
      setError(err.message || "Could not reject the commission payment.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Bookings & payments
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Monitor service requests and record offline payments after confirming receipt.
            This portal does not collect or process online payments.
          </p>
        </div>
        <button
          type="button"
          onClick={loadBookings}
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

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <label className="relative block">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search booking, customer, worker, or service"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          />
        </label>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {BOOKING_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              aria-pressed={filter === status}
              className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                filter === status
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </section>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">
          Loading bookings…
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">
          {error ? "Booking data is unavailable." : "No bookings match this search."}
        </div>
      ) : (
        <section className="space-y-4" aria-label="Bookings">
          {filteredBookings.map((booking) => {
            const status = booking.status || "Pending";
            const paymentStatus = booking.paymentStatus || "Pending";
            const busy = busyId === String(booking.id);
            return (
              <article key={booking.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                      {booking.serviceName || "Service booking"}
                    </p>
                    <p className="mt-1 break-all text-xs text-slate-400">ID: {booking.id}</p>
                    <p className="mt-2 text-sm text-slate-500">
                      {booking.bookingDate || "Date not selected"}
                      {booking.bookingTime ? ` · ${booking.bookingTime}` : ""}
                    </p>
                  </div>
                  <span className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(status)}`}>
                    {status}
                  </span>
                </div>

                <div className="grid gap-4 py-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">Customer</p>
                    <p className="mt-1 font-semibold text-slate-800">{booking.customerName || "Unknown"}</p>
                    {booking.customerEmail && <p className="mt-0.5 break-all text-slate-500">{booking.customerEmail}</p>}
                    {booking.customerPhone && (
                      <p className="mt-0.5 text-slate-500">
                        {booking.customerPhone}
                      </p>
                    )}
                    {booking.serviceAddress && (
                      <p className="mt-0.5 break-words text-slate-500">{booking.serviceAddress}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">Worker</p>
                    <p className="mt-1 font-semibold text-slate-800">{booking.workerName || "Not assigned"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">Payment method</p>
                    <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-slate-800">
                      <CreditCard size={15} /> {booking.paymentMethod || "Not selected"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">Estimated · payment</p>
                    <p className="mt-1 inline-flex items-center gap-1 font-semibold text-slate-800">
                      <IndianRupee size={15} />
                      {Number(booking.estimatedPrice || 0).toLocaleString("en-IN")} · {paymentStatus}
                    </p>
                  </div>
                </div>

                {Number(booking.workerCommissionAmount || 0) > 0 && (
                  <div className="mb-4 flex flex-col justify-between gap-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs font-bold uppercase text-indigo-700">
                        5% worker commission
                      </p>
                      <p className="mt-1 font-bold text-slate-900">
                        ₹{Number(booking.workerCommissionAmount).toLocaleString("en-IN")} ·{" "}
                        {booking.commissionStatus}
                      </p>
                      {booking.commissionPaymentReference && (
                        <p className="mt-1 break-all text-xs text-slate-600">
                          Reference: {booking.commissionPaymentReference}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {["Pending", "Submitted", "Rejected"].includes(booking.commissionStatus) && (
                        <button
                          type="button"
                          onClick={() => handleConfirmCommission(booking)}
                          disabled={busy}
                          className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                        >
                          {busy
                            ? "Verifying…"
                            : booking.commissionStatus === "Rejected"
                              ? "Confirm received now"
                              : "Confirm commission received"}
                        </button>
                      )}
                      {booking.commissionStatus === "Submitted" && (
                        <button
                          type="button"
                          onClick={() => handleRejectCommission(booking)}
                          disabled={busy}
                          className="shrink-0 rounded-lg border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
                        >
                          Mark payment not received
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {status === "Completed" && paymentStatus === "Pending" && (
                  <div className="flex flex-col justify-between gap-3 rounded-xl bg-amber-50 p-4 sm:flex-row sm:items-center">
                    <p className="text-sm text-amber-900">
                      Confirm the cash/UPI payment was received before recording it as paid.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleMarkPaid(booking)}
                      disabled={busy}
                      className="shrink-0 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      {busy ? "Recording…" : "Record payment received"}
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
