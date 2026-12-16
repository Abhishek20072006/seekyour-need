import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  IndianRupee,
  RefreshCw,
  Save,
  Wallet,
} from "lucide-react";
import {
  confirmWorkerCommission,
  getAdminServiceRequests,
  getCommissionPaymentSettings,
  markWorkerCommissionNotReceived,
  saveCommissionPaymentSettings,
} from "../../lib/auth";

const EMPTY_SETTINGS = {
  upiId: "",
  upiAccountName: "",
  bankName: "",
  bankAccountName: "",
  bankAccountNumber: "",
  bankIfsc: "",
};

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

export default function AdminCommissions() {
  const [bookings, setBookings] = useState([]);
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchData = useCallback(() => {
    return Promise.all([
      getAdminServiceRequests(),
      getCommissionPaymentSettings(),
    ]);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [requests, paymentSettings] = await fetchData();
      setBookings(requests);
      setSettings({ ...EMPTY_SETTINGS, ...paymentSettings });
    } catch (err) {
      setError(err.message || "Unable to load commission data.");
    } finally {
      setLoading(false);
    }
  }, [fetchData]);

  useEffect(() => {
    let active = true;
    fetchData()
      .then(([requests, paymentSettings]) => {
        if (!active) return;
        setBookings(requests);
        setSettings({ ...EMPTY_SETTINGS, ...paymentSettings });
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load commission data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchData]);

  const commissions = useMemo(
    () =>
      bookings.filter(
        (booking) =>
          Number(booking.workerCommissionAmount || 0) > 0 ||
          (booking.commissionStatus && booking.commissionStatus !== "Not Due")
      ),
    [bookings]
  );

  const totals = useMemo(() => {
    return commissions.reduce(
      (result, booking) => {
        const amount = Number(booking.workerCommissionAmount || 0);
        if (booking.commissionStatus === "Paid") {
          result.paid += amount;
          result.paidCount += 1;
        } else if (booking.commissionStatus === "Submitted") {
          result.submitted += amount;
          result.awaiting += amount;
          result.submittedCount += 1;
        } else if (booking.commissionStatus === "Pending") {
          result.awaiting += amount;
          result.pendingCount += 1;
        } else if (booking.commissionStatus === "Rejected") {
          result.awaiting += amount;
          result.rejectedCount += 1;
        }
        return result;
      },
      {
        paid: 0,
        awaiting: 0,
        submitted: 0,
        paidCount: 0,
        pendingCount: 0,
        submittedCount: 0,
        rejectedCount: 0,
      }
    );
  }, [commissions]);

  async function handleSaveSettings(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const saved = await saveCommissionPaymentSettings(settings);
      setSettings({ ...EMPTY_SETTINGS, ...saved });
      setNotice("Worker commission payment details saved.");
    } catch (err) {
      setError(err.message || "Unable to save payment details.");
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirm(booking) {
    if (
      !window.confirm(
        `Confirm receipt of ${formatCurrency(booking.workerCommissionAmount)} from ${booking.workerName || "this worker"}?`
      )
    ) {
      return;
    }

    setBusyId(String(booking.id));
    setError("");
    setNotice("");
    try {
      const updated = await confirmWorkerCommission(booking.id);
      setBookings((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      );
      setNotice(`Commission confirmed for ${booking.workerName || "worker"}.`);
    } catch (err) {
      setError(err.message || "Unable to confirm this commission.");
    } finally {
      setBusyId("");
    }
  }

  async function handleMarkNotReceived(booking) {
    if (
      !window.confirm(
        `Mark the submitted commission payment from ${booking.workerName || "this worker"} as not received? They will need to pay again and resubmit a reference.`
      )
    ) {
      return;
    }

    setBusyId(String(booking.id));
    setError("");
    setNotice("");
    try {
      const updated = await markWorkerCommissionNotReceived(booking.id);
      setBookings((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      );
      setNotice(`Payment marked not received for ${booking.workerName || "worker"}.`);
    } catch (err) {
      setError(err.message || "Unable to mark the payment as not received.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Commission analysis
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Review 5% worker commissions, verify submitted transfers, and configure the payment details workers see.
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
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

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Commission totals">
        <SummaryCard
          label="Commission recorded"
          value={formatCurrency(totals.paid + totals.awaiting)}
          detail={`${commissions.length} commission bookings`}
          icon={IndianRupee}
        />
        <SummaryCard
          label="Awaiting payment / verification"
          value={formatCurrency(totals.awaiting)}
          detail={`${totals.pendingCount + totals.submittedCount + totals.rejectedCount} unpaid · ${totals.rejectedCount} rejected`}
          icon={Wallet}
        />
        <SummaryCard
          label="Submitted for review"
          value={formatCurrency(totals.submitted)}
          detail={`${totals.submittedCount} transfers`}
          icon={RefreshCw}
        />
        <SummaryCard
          label="Confirmed received"
          value={formatCurrency(totals.paid)}
          detail={`${totals.paidCount} payments`}
          icon={CheckCircle2}
        />
      </section>

      <form
        onSubmit={handleSaveSettings}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="mb-5">
          <h3 className="text-lg font-bold text-slate-900">Payment details for workers</h3>
          <p className="mt-1 text-sm text-slate-600">
            Workers can view these details when paying their commission. Add UPI, bank transfer, or both.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <fieldset className="space-y-3 rounded-xl border border-slate-200 p-4">
            <legend className="px-1 text-sm font-bold text-slate-800">UPI</legend>
            <label className="block text-sm font-medium text-slate-700">
              UPI ID
              <input
                value={settings.upiId}
                onChange={(event) =>
                  setSettings((current) => ({ ...current, upiId: event.target.value }))
                }
                className={inputClass}
                placeholder="admin@upi"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Account holder name
              <input
                value={settings.upiAccountName}
                onChange={(event) =>
                  setSettings((current) => ({
                    ...current,
                    upiAccountName: event.target.value,
                  }))
                }
                className={inputClass}
              />
            </label>
          </fieldset>

          <fieldset className="space-y-3 rounded-xl border border-slate-200 p-4">
            <legend className="px-1 text-sm font-bold text-slate-800">Bank transfer</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <SettingsField label="Bank name" name="bankName" settings={settings} setSettings={setSettings} />
              <SettingsField label="Account holder" name="bankAccountName" settings={settings} setSettings={setSettings} />
              <SettingsField label="Account number" name="bankAccountNumber" settings={settings} setSettings={setSettings} />
              <SettingsField label="IFSC code" name="bankIfsc" settings={settings} setSettings={setSettings} />
            </div>
          </fieldset>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <Save size={16} />
          {saving ? "Saving…" : "Save payment details"}
        </button>
      </form>

      <section className="space-y-4" aria-label="Commission records">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Commission records</h3>
          <p className="mt-1 text-sm text-slate-600">
            Confirm a transfer only after checking that it arrived in the configured account.
          </p>
        </div>
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
            Loading commission records…
          </div>
        ) : commissions.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
            No commission records yet. Commissions are created when a completed booking’s customer payment is recorded.
          </div>
        ) : (
          commissions.map((booking) => (
            <article
              key={booking.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <p className="font-bold text-slate-900">
                    {booking.workerName || "Worker"} · {booking.serviceName || "Service"}
                  </p>
                  <p className="mt-1 break-all text-xs text-slate-500">
                    Booking {booking.id}
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    Job amount: {formatCurrency(booking.estimatedPrice)} · Commission:{" "}
                    <strong>{formatCurrency(booking.workerCommissionAmount)}</strong>
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Status: <strong>{booking.commissionStatus || "Not Due"}</strong>
                    {booking.commissionPaymentMethod
                      ? ` · Method: ${booking.commissionPaymentMethod}`
                      : ""}
                  </p>
                  {booking.commissionPaymentReference && (
                    <p className="mt-1 break-all text-sm text-slate-600">
                      Payment reference: {booking.commissionPaymentReference}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {["Pending", "Submitted", "Rejected"].includes(booking.commissionStatus) && (
                    <button
                      type="button"
                      onClick={() => handleConfirm(booking)}
                      disabled={busyId === String(booking.id)}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <CheckCircle2 size={16} />
                      {busyId === String(booking.id)
                        ? "Confirming…"
                        : booking.commissionStatus === "Rejected"
                          ? "Confirm received now"
                          : "Confirm payment received"}
                    </button>
                  )}
                  {booking.commissionStatus === "Submitted" && (
                    <button
                      type="button"
                      onClick={() => handleMarkNotReceived(booking)}
                      disabled={busyId === String(booking.id)}
                      className="inline-flex shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
                    >
                      Mark payment not received
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}

function SettingsField({ label, name, settings, setSettings }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input
        value={settings[name]}
        onChange={(event) =>
          setSettings((current) => ({ ...current, [name]: event.target.value }))
        }
        className={inputClass}
      />
    </label>
  );
}

function SummaryCard({ label, value, detail, icon: Icon }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{value}</p>
          <p className="mt-1 text-xs text-slate-500">{detail}</p>
        </div>
        <span className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
          <Icon size={20} />
        </span>
      </div>
    </article>
  );
}
