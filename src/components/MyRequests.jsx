
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  cancelServiceRequest,
  getMyServiceRequests,
  submitServiceReport,
  submitWorkerReview,
} from "../lib/auth";
import {
  CalendarDays,
  Clock,
  CreditCard,
  MapPin,
  IndianRupee,
  ClipboardList,
  BriefcaseBusiness,
  RefreshCw,
  Send,
  Star,
  Flag,
  ChevronDown,
} from "lucide-react";

const SERVICE_REPORT_REASONS = [
  "Safety concern",
  "Service quality",
  "Payment issue",
  "Worker conduct",
  "Other",
];

function WorkerReviewForm({ requestId, busy, onSubmit }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(requestId, rating, comment);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 sm:p-5"
    >
      <h3 className="font-bold text-gray-900">How was your service?</h3>
      <p className="mt-1 text-sm text-gray-600">
        Only completed bookings can be reviewed. You can submit one review per booking.
      </p>
      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-semibold text-gray-700">
          Your rating
        </legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              aria-label={`${value} star${value === 1 ? "" : "s"}`}
              aria-pressed={rating === value}
              className="rounded-md p-1 focus-visible:outline-2 focus-visible:outline-indigo-600"
            >
              <Star
                size={24}
                className={
                  value <= rating
                    ? "fill-amber-400 text-amber-500"
                    : "text-gray-300"
                }
              />
            </button>
          ))}
        </div>
      </fieldset>
      <label className="mt-4 block text-sm font-semibold text-gray-700">
        Comment (optional)
        <textarea
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          maxLength={1000}
          rows={3}
          className="mt-2 w-full rounded-xl border border-gray-200 bg-white p-3 font-normal outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          placeholder="Share helpful feedback about the service"
        />
      </label>
      <button
        type="submit"
        disabled={busy}
        className="mt-3 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60"
      >
        <Send size={15} />
        {busy ? "Submitting…" : "Submit review"}
      </button>
    </form>
  );
}

function ServiceReportForm({ requestId, busy, onSubmit }) {
  const [reason, setReason] = useState(SERVICE_REPORT_REASONS[0]);
  const [description, setDescription] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(requestId, reason, description);
  }

  return (
    <section className="rounded-xl border border-rose-100 bg-rose-50/50 p-4 sm:p-5">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-3 text-left font-bold text-gray-900"
      >
        <span className="flex items-center gap-2">
          <Flag size={17} className="text-rose-600" />
          Report a problem
        </span>
        <ChevronDown
          size={18}
          className={`shrink-0 text-gray-500 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      {isOpen && (
        <form onSubmit={handleSubmit} className="mt-3 border-t border-rose-100 pt-4">
          <p className="text-sm text-gray-600">
            Your report will be sent privately to the admin team for review.
          </p>
          <label className="mt-4 block text-sm font-semibold text-gray-700">
            Reason
            <select
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="mt-2 w-full rounded-xl border border-gray-200 bg-white p-3 font-normal outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
            >
              {SERVICE_REPORT_REASONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="mt-4 block text-sm font-semibold text-gray-700">
            Details
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={1000}
              rows={3}
              required
              className="mt-2 w-full rounded-xl border border-gray-200 bg-white p-3 font-normal outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
              placeholder="Describe what happened"
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-wait disabled:opacity-60"
          >
            <Send size={15} />
            {busy ? "Submitting…" : "Submit report"}
          </button>
        </form>
      )}
    </section>
  );
}

export default function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [reviewBusyId, setReviewBusyId] = useState("");
  const [reportBusyId, setReportBusyId] = useState("");

  async function loadRequests(showLoading = false) {
    if (showLoading) setLoading(true);
    try {
      const result = await getMyServiceRequests();
      setRequests(Array.isArray(result) ? result : []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load service requests.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let isMounted = true;

    getMyServiceRequests()
      .then((result) => {
        if (isMounted) {
          setRequests(Array.isArray(result) ? result : []);
          setError("");
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || "Unable to load service requests.");
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleCancel(requestId) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this service request?"
    );

    if (!confirmed) return;

    try {
      await cancelServiceRequest(requestId);
      await loadRequests(true);
    } catch (err) {
      setError(err.message || "Could not cancel the request.");
    }
  }

  async function handleReviewSubmit(requestId, rating, comment) {
    setReviewBusyId(requestId);
    setError("");
    setNotice("");
    try {
      await submitWorkerReview(requestId, rating, comment);
      setNotice("Thank you. Your review has been submitted.");
      await loadRequests(true);
    } catch (err) {
      setError(err.message || "Unable to submit your review.");
    } finally {
      setReviewBusyId("");
    }
  }

  async function handleReportSubmit(requestId, reason, description) {
    setReportBusyId(requestId);
    setError("");
    setNotice("");
    try {
      await submitServiceReport(requestId, reason, description);
      setNotice("Your report has been sent to the admin team for review.");
      await loadRequests(true);
    } catch (err) {
      setError(err.message || "Unable to submit your report.");
    } finally {
      setReportBusyId("");
    }
  }

  function formatDate(date) {
    if (!date) return "Not selected";

    // Avoid timezone shifting for YYYY-MM-DD booking dates.
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      const [year, month, day] = date.split("-").map(Number);
      return new Date(year, month - 1, day).toLocaleDateString(
        "en-IN",
        {
          day: "numeric",
          month: "short",
          year: "numeric",
        }
      );
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function formatTime(time) {
    if (!time) return "Not selected";

    const match = /^(\d{1,2}):(\d{2})$/.exec(time);

    if (match) {
      const hours = Number(match[1]);
      const minutes = Number(match[2]);

      if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
        const date = new Date();
        date.setHours(hours, minutes, 0, 0);

        return date.toLocaleTimeString("en-IN", {
          hour: "numeric",
          minute: "2-digit",
        });
      }
    }

    return time;
  }

  function getStatusClass(status) {
    switch (status) {
      case "Accepted":
        return "bg-green-100 text-green-700";
      case "In Progress":
        return "bg-blue-100 text-blue-700";
      case "Completed":
        return "bg-purple-100 text-purple-700";
      case "Cancelled":
      case "Rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-amber-100 text-amber-800";
    }
  }

  function renderProgress(status) {
    const steps = ["Pending", "Accepted", "In Progress", "Completed"];
    const currentStep = steps.indexOf(status);
    const terminalStatus = status === "Cancelled" || status === "Rejected";

    if (terminalStatus) {
      return (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-800">
          This request was {status.toLowerCase()}. Contact support if you need help.
        </div>
      );
    }

    return (
      <section aria-label={`Booking progress: ${status}`} className="rounded-xl border border-gray-100 bg-gray-50 p-4 sm:p-5">
        <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-500">
          Booking progress
        </h3>
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {steps.map((step, index) => {
            const isComplete = currentStep >= index;
            const isCurrent = currentStep === index;

            return (
              <li
                key={step}
                aria-current={isCurrent ? "step" : undefined}
                className={`rounded-lg border p-3 text-sm ${
                  isCurrent
                    ? "border-blue-200 bg-blue-50 text-blue-800"
                    : isComplete
                      ? "border-emerald-100 bg-emerald-50 text-emerald-800"
                      : "border-gray-200 bg-white text-gray-500"
                }`}
              >
                <span className="block text-xs font-semibold uppercase tracking-wide">
                  Step {index + 1}
                </span>
                <span className="mt-1 block font-semibold">{step}</span>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-sm text-gray-600">
          {status === "Pending"
            ? "Waiting for the worker to respond to your request."
            : status === "Accepted"
              ? "The worker accepted your request and will begin the service as scheduled."
              : status === "In Progress"
                ? "The service is currently in progress."
                : "The service is complete."}
        </p>
      </section>
    );
  }

  function getPaymentLabel(paymentType) {
    switch (paymentType) {
      case "Cash":
        return "Cash after service";
      case "UPI":
        return "UPI payment";
      case "Card":
        return "Debit / Credit card";
      default:
        return paymentType || "Not specified";
    }
  }

  function getBookingDate(request) {
    return (
      request.bookingDate ||
      request.preferredDate ||
      request.scheduledDate ||
      ""
    );
  }

  function getBookingTime(request) {
    return (
      request.bookingTime ||
      request.preferredTime ||
      request.scheduledTime ||
      ""
    );
  }

  function getPaymentType(request) {
    return request.paymentType || request.paymentMethod || "";
  }

  return (
    <div className="min-h-[70vh] bg-gray-50 px-4 py-10 sm:py-12">
      <div className="mx-auto max-w-5xl">
        {/* PAGE HEADER */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Customer dashboard
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
              My Requests
            </h1>

            <p className="mt-2 text-gray-500">
              Manage bookings, check schedules, and view payment preferences.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => loadRequests(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 font-semibold text-gray-700 transition hover:bg-gray-100"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <Link
              to="/services"
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              + Book a Service
            </Link>
          </div>
        </div>

        {/* SUMMARY */}
        {!loading && requests.length > 0 && (
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <ClipboardList size={22} />
                </span>
                <div>
                  <p className="text-sm text-gray-500">Total requests</p>
                  <p className="text-2xl font-extrabold text-gray-900">
                    {requests.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-amber-50 p-3 text-amber-600">
                  <Clock size={22} />
                </span>
                <div>
                  <p className="text-sm text-gray-500">Pending requests</p>
                  <p className="text-2xl font-extrabold text-gray-900">
                    {
                      requests.filter(
                        (request) =>
                          !request.status ||
                          request.status === "Pending"
                      ).length
                    }
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-green-50 p-3 text-green-600">
                  <BriefcaseBusiness size={22} />
                </span>
                <div>
                  <p className="text-sm text-gray-500">Completed</p>
                  <p className="text-2xl font-extrabold text-gray-900">
                    {
                      requests.filter(
                        (request) => request.status === "Completed"
                      ).length
                    }
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
          >
            {error}
          </div>
        )}
        {notice && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800"
          >
            {notice}
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
            <RefreshCw
              size={30}
              className="mx-auto animate-spin text-blue-600"
            />
            <p className="mt-4 font-medium text-gray-600">
              Loading your requests...
            </p>
          </div>
        ) : requests.length === 0 ? (
          /* EMPTY STATE */
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <ClipboardList size={32} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              No requests yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-gray-500">
              You haven't requested a service yet. Explore available
              services and book the help you need.
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              The report option appears on a service request after you book a service.
            </p>

            <Link
              to="/services"
              className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              Explore Services
            </Link>
          </div>
        ) : (
          /* REQUEST CARDS */
          <div className="space-y-5">
            {requests.map((request) => {
              const bookingDate = getBookingDate(request);
              const bookingTime = getBookingTime(request);
              const paymentType = getPaymentType(request);

              const estimatedPrice =
                request.estimatedPrice ??
                request.price ??
                request.amount;

              const paymentStatus =
                request.paymentStatus || "Pending";

              return (
                <article
                  key={request.id}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  {/* CARD HEADER */}
                  <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                        Service request
                      </p>

                      <h2 className="mt-2 text-xl font-bold text-gray-900">
                        {request.serviceName || "Service Request"}
                      </h2>

                      <p className="mt-1 text-sm text-gray-500">
                        Requested on {formatDate(request.createdAt)}
                      </p>

                      {request.id && (
                        <p className="mt-1 break-all text-xs text-gray-400">
                          Request ID: {request.id}
                        </p>
                      )}
                    </div>

                    <span
                      className={`inline-flex w-fit rounded-full px-3 py-1.5 text-sm font-semibold ${getStatusClass(
                        request.status || "Pending"
                      )}`}
                    >
                      {request.status || "Pending"}
                    </span>
                  </div>

                  <div className="space-y-6 p-5 sm:p-6">
                    {request.report ? (
                      <div className="rounded-xl border border-rose-100 bg-rose-50/50 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="flex items-center gap-2 font-bold text-gray-900">
                            <Flag size={17} className="text-rose-600" />
                            Report submitted
                          </h3>
                          <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold capitalize text-rose-700">
                            {request.report.status || "open"}
                          </span>
                        </div>
                        <p className="mt-2 text-sm font-semibold text-gray-700">
                          {request.report.reason}
                        </p>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-gray-600">
                          {request.report.description}
                        </p>
                      </div>
                    ) : (
                      <ServiceReportForm
                        requestId={request.id}
                        busy={reportBusyId === request.id}
                        onSubmit={handleReportSubmit}
                      />
                    )}

                    {renderProgress(request.status || "Pending")}

                    {/* BOOKING INFORMATION */}
                    <div>
                      <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-500">
                        Booking information
                      </h3>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <CalendarDays size={20} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm text-gray-500">
                              Booking date
                            </p>
                            <p className="mt-1 font-semibold text-gray-900">
                              {formatDate(bookingDate)}
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                            <Clock size={20} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm text-gray-500">
                              Booking time
                            </p>
                            <p className="mt-1 font-semibold text-gray-900">
                              {formatTime(bookingTime)}
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
                            <BriefcaseBusiness size={20} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm text-gray-500">
                              Assigned worker
                            </p>
                            <p className="mt-1 break-words font-semibold text-gray-900">
                              {request.workerName &&
                              request.workerName !== "Worker not assigned"
                                ? request.workerName
                                : "Not assigned yet"}
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                            <MapPin size={20} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm text-gray-500">
                              Service location
                            </p>
                            <p className="mt-1 break-words font-semibold text-gray-900">
                              {request.location || "Not provided"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* PAYMENT INFORMATION */}
                    <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 sm:p-5">
                      <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-500">
                        Payment information
                      </h3>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                            <CreditCard size={20} />
                          </span>
                          <div>
                            <p className="text-sm text-gray-500">
                              Payment method
                            </p>
                            <p className="mt-1 font-semibold text-gray-900">
                              {getPaymentLabel(paymentType)}
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-green-600 shadow-sm">
                            <IndianRupee size={20} />
                          </span>
                          <div>
                            <p className="text-sm text-gray-500">
                              Estimated price
                            </p>
                            <p className="mt-1 font-semibold text-gray-900">
                              {estimatedPrice !== undefined &&
                              estimatedPrice !== null &&
                              estimatedPrice !== ""
                                ? `₹${Number(estimatedPrice).toLocaleString(
                                    "en-IN"
                                  )}`
                                : "To be confirmed"}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 border-t border-gray-200 pt-3">
                        <p className="text-sm text-gray-500">
                          Payment status
                        </p>
                        <span
                          className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            paymentStatus === "Paid"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {paymentStatus === "Paid"
                            ? "Paid · confirmed offline"
                            : "Pending · pay worker directly"}
                        </span>
                      </div>
                    </div>

                    {request.status === "Completed" &&
                      (request.review ? (
                        <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
                          <div className="flex items-center gap-2 font-bold text-gray-900">
                            <Star size={18} className="fill-amber-400 text-amber-500" />
                            Your review: {request.review.rating}/5
                          </div>
                          {request.review.comment && (
                            <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">
                              {request.review.comment}
                            </p>
                          )}
                        </div>
                      ) : (
                        <WorkerReviewForm
                          requestId={request.id}
                          busy={reviewBusyId === request.id}
                          onSubmit={handleReviewSubmit}
                        />
                      ))}

                    {/* REQUIREMENT DETAILS */}
                    {request.details && (
                      <div>
                        <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-gray-500">
                          Request details
                        </h3>
                        <p className="whitespace-pre-wrap break-words rounded-xl border border-gray-100 bg-white p-4 text-sm leading-7 text-gray-700">
                          {request.details}
                        </p>
                      </div>
                    )}

                    {/* CANCEL ACTION */}
                    {request.status !== "Cancelled" &&
                      request.status !== "Rejected" &&
                      request.status !== "Completed" && (
                        <div className="flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-xs leading-5 text-gray-500">
                            Your booking is a request until the worker
                            confirms availability.
                          </p>

                          <button
                            type="button"
                            onClick={() => handleCancel(request.id)}
                            className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                          >
                            Cancel Request
                          </button>
                        </div>
                      )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
