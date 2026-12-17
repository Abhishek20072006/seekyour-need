import { useEffect, useMemo, useState } from "react";

import { Link, useLocation } from "react-router-dom";

import {

  Search,

  MapPin,

  Star,

  BriefcaseBusiness,

  Clock3,

  Phone,

  SlidersHorizontal,
  CheckCircle2,
  UserRound,
  X,
} from "lucide-react";

import {

  getCurrentUser,
  fetchPublicWorkerProfiles,

  createServiceRequest,

} from "../lib/auth";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

const weekdays = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function getWorkerAvailabilityForDate(worker, date) {
  if (!date) return null;

  const [year, month, day] = date.split("-").map(Number);
  const selectedDay = weekdays[new Date(year, month - 1, day).getDay()];
  const workingDays = Array.isArray(worker.workingDays)
    ? worker.workingDays
    : [];

  if (
    workingDays.length > 0 &&
    !workingDays.some(
      (workingDay) =>
        String(workingDay).toLowerCase() === selectedDay.toLowerCase()
    )
  ) {
    return `${worker.name || "This worker"} does not list ${selectedDay} as a working day. Choose another date or contact the worker.`;
  }

  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  if (date === today && worker.available !== true) {
    return `${worker.name || "This worker"} is currently marked unavailable today. Choose another date or contact the worker.`;
  }

  return null;
}

function WorkerReviewList({ reviews, workerName }) {
  const writtenReviews = Array.isArray(reviews)
    ? reviews.filter((review) => String(review.comment || "").trim())
    : [];
  const [showAll, setShowAll] = useState(false);

  if (writtenReviews.length === 0) return null;

  const visibleReviews = showAll ? writtenReviews : writtenReviews.slice(0, 2);

  return (
    <section
      aria-label={`Written reviews for ${workerName || "worker"}`}
      className="mt-4 rounded-xl border border-amber-100 bg-amber-50/60 p-3"
    >
      <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
        Recent reviews
      </h3>
      <div className="mt-2 space-y-3">
        {visibleReviews.map((review) => (
          <article key={review.id || review.createdAt}>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-700">
                {review.customerName || "Customer"}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-amber-700">
                <Star size={13} className="fill-amber-400 text-amber-400" />
                {Number(review.rating || 0)}/5
              </span>
            </div>
            <p className="mt-1 break-words text-sm leading-5 text-slate-600">
              {review.comment}
            </p>
          </article>
        ))}
      </div>
      {writtenReviews.length > 2 && (
        <button
          type="button"
          aria-expanded={showAll}
          onClick={() => setShowAll((expanded) => !expanded)}
          className="mt-3 text-sm font-semibold text-indigo-700 hover:text-indigo-900"
        >
          {showAll ? "Show fewer reviews" : `Show more reviews (${writtenReviews.length - 2})`}
        </button>
      )}
    </section>
  );
}

export default function FindWorkers() {

  // Worker state must be declared inside this component.
  const routeLocation = useLocation();

  const [workers, setWorkers] = useState([]);
  const [workerLoadError, setWorkerLoadError] = useState("");

  const [search, setSearch] = useState(
    () => routeLocation.state?.searchTerm || ""
  );

  const [location, setLocation] = useState(
    () => routeLocation.state?.location || ""
  );
  const [district] = useState(() => routeLocation.state?.district || "");

  const [category, setCategory] = useState("All");

  const [availableOnly, setAvailableOnly] = useState(false);

  const [sortBy, setSortBy] = useState("recommended");

  const [selectedWorker, setSelectedWorker] = useState(null);

  const [requestDetails, setRequestDetails] = useState("");

  const [customerPhone, setCustomerPhone] = useState("");

  const [requestLocation, setRequestLocation] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  const [submitting, setSubmitting] = useState(false);

  // Load only public, approved worker profiles.

  async function refreshWorkers() {
    try {
      const profiles = await fetchPublicWorkerProfiles();
      setWorkers((Array.isArray(profiles) ? profiles : []).map((worker) => ({
        ...worker,
        id: worker.id || worker.userId,
        category: worker.category || worker.profession || "Other",
        available: Boolean(worker.available ?? worker.isAvailable ?? true),
        experience: Number(worker.experience || 0),
        rating: Number(worker.rating || 0),
        price: Number(worker.price || 0),
      })));
      setWorkerLoadError("");
    } catch (err) {
      console.error("Unable to load workers:", err);
      setWorkers([]);
      setWorkerLoadError(
        err.message || "Could not load workers. Please try again."
      );

    }

  }

  useEffect(() => {

    refreshWorkers();

    const handleUpdate = () => refreshWorkers();

    window.addEventListener("seekyourneed-workers-updated", handleUpdate);

    window.addEventListener(

      "seekyourneed-worker-availability-change",

      handleUpdate

    );

    window.addEventListener("storage", handleUpdate);

    window.addEventListener("focus", handleUpdate);

    return () => {

      window.removeEventListener(

        "seekyourneed-workers-updated",

        handleUpdate

      );

      window.removeEventListener(

        "seekyourneed-worker-availability-change",

        handleUpdate

      );

      window.removeEventListener("storage", handleUpdate);

      window.removeEventListener("focus", handleUpdate);

    };

  }, []);

  const categories = useMemo(

    () => [

      "All",

      ...new Set(workers.map((worker) => worker.category).filter(Boolean)),

    ],

    [workers]

  );

  const filteredWorkers = useMemo(() => {
    const term = search.trim().toLowerCase();

    const placeTerms = location
      .split(",")
      .map((part) => part.trim().toLowerCase())
      .filter(Boolean);

    const workerLocations = (worker) => [
      worker.location,
      ...(Array.isArray(worker.workingLocations) ? worker.workingLocations : []),
      ...(Array.isArray(worker.serviceCities) ? worker.serviceCities : []),
      ...(Array.isArray(worker.serviceLocalities) ? worker.serviceLocalities : []),
    ]
      .filter(Boolean)
      .map((value) => String(value).toLowerCase());

    let result = workers.filter((worker) => {

      const skills = Array.isArray(worker.skills) ? worker.skills : [];

      const searchableText = [

        worker.name,

        worker.profession,

        worker.category,

        worker.description,

        ...skills,

      ]

        .filter(Boolean)

        .join(" ")

        .toLowerCase();

      const matchesSearch = !term || searchableText.includes(term);

      const matchesLocation =
        placeTerms.length === 0 ||
        placeTerms.some((place) =>
          workerLocations(worker).some((workerLocation) =>
            workerLocation.includes(place)
          )
        );

      const matchesCategory =

        category === "All" || worker.category === category;

      const matchesAvailability =

        !availableOnly || worker.available === true;

      return (

        matchesSearch &&

        matchesLocation &&

        matchesCategory &&

        matchesAvailability

      );

    });

    if (sortBy === "rating") {

      result = [...result].sort(

        (a, b) => Number(b.rating || 0) - Number(a.rating || 0)

      );

    } else if (sortBy === "price-low") {

      result = [...result].sort(

        (a, b) => Number(a.price || 0) - Number(b.price || 0)

      );

    } else if (sortBy === "experience") {

      result = [...result].sort(

        (a, b) => Number(b.experience || 0) - Number(a.experience || 0)

      );

    } else if (sortBy === "available") {

      result = [...result].sort(

        (a, b) => Number(b.available) - Number(a.available)

      );

    }

    return result;

  }, [workers, search, location, category, availableOnly, sortBy]);

  function openRequest(worker) {

    setSelectedWorker(worker);

    setRequestDetails("");

    setCustomerPhone(getCurrentUser()?.phone || "");
    setRequestLocation("");
    setBookingDate("");
    setBookingTime("");
    setPaymentMethod("Cash");

    setMessage("");

    setError("");

  }

  async function submitRequest(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    const user = getCurrentUser();
    if (!user) {
      setError("Please log in as a customer before booking a service.");
      return;
    }
    if (user.role !== "customer") {
      setError("Only customer accounts can book a service.");
      return;
    }
    if (!selectedWorker) {
      setError("Please select a worker.");
      return;
    }
    if (!bookingDate || !bookingTime) {
      setError("Please select your preferred booking date and time.");
      return;
    }
    if (
      !/^[0-9+\-\s()]{7,20}$/.test(customerPhone.trim()) ||
      !/\d/.test(customerPhone)
    ) {
      setError("Please enter a valid phone number.");
      return;
    }

    const today = new Date();
    const todayLocal = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");
    if (bookingDate < todayLocal) {
      setError("Booking date cannot be in the past.");
      return;
    }
    const availabilityMessage = getWorkerAvailabilityForDate(
      selectedWorker,
      bookingDate
    );
    if (availabilityMessage) {
      setError(availabilityMessage);
      return;
    }
    if (requestLocation.trim().length < 5) {
      setError("Please enter your full service address.");
      return;
    }
    if (!requestDetails.trim()) {
      setError("Please describe the service you need.");
      return;
    }
    if (!["Cash", "UPI"].includes(paymentMethod)) {
      setError("Please select Cash or UPI as your offline payment method.");
      return;
    }

    setSubmitting(true);
    try {
      const estimatedPrice = Number(selectedWorker.price || 0);
      await createServiceRequest({
        workerId: selectedWorker.userId || selectedWorker.id,
        workerUserId: selectedWorker.userId || selectedWorker.id,
        workerName: selectedWorker.name,
        serviceName: selectedWorker.category || selectedWorker.profession || "Service",
        bookingDate,
        preferredDate: bookingDate,
        scheduledDate: bookingDate,
        bookingTime,
        preferredTime: bookingTime,
        scheduledTime: bookingTime,
        serviceTime: bookingTime,
        paymentType: paymentMethod,
        paymentMethod,
        estimatedPrice,
        paymentStatus: "Pending",
        customerPhone: customerPhone.trim(),
        location: requestLocation.trim(),
        serviceAddress: requestLocation.trim(),
        details: requestDetails.trim(),
      });

      setMessage(
        `Booking request submitted successfully for ${selectedWorker.name} on ${bookingDate} at ${bookingTime}. Estimated price: ₹${estimatedPrice.toLocaleString("en-IN")}. Payment method: ${paymentMethod}. Payment status: Pending. You can track your request in My Requests.`
      );
      setSelectedWorker(null);
      setRequestDetails("");
      setCustomerPhone("");
      setRequestLocation("");
      setBookingDate("");
      setBookingTime("");
      setPaymentMethod("Cash");
    } catch (err) {
      setError(err.message || "Unable to submit your booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const bookingAvailabilityMessage =
    selectedWorker && bookingDate
      ? getWorkerAvailabilityForDate(selectedWorker, bookingDate)
      : null;

  return (

    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">

      <div className="mx-auto max-w-7xl">

        <header className="mb-8">

          <p className="text-sm font-bold tracking-widest text-indigo-600">

            SEEKYOURNEED

          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">

            Find Trusted Workers Near You

          </h1>

          <p className="mt-3 max-w-2xl leading-7 text-slate-600">

            Compare local professionals, check their availability, explore

            their experience, and request the service you need.

          </p>

        </header>

        {message && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4"
            onClick={(event) => {
              if (event.target === event.currentTarget) setMessage("");
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-success-title"
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2
                    size={24}
                    className="shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                  <h2
                    id="booking-success-title"
                    className="text-xl font-bold text-slate-900"
                  >
                    Booking request submitted
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setMessage("")}
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
                  aria-label="Close booking confirmation"
                >
                  <X size={20} />
                </button>
              </div>
              <p role="status" className="mt-4 text-sm leading-6 text-slate-700">
                {message}
              </p>
              <Link
                to="/my-requests"
                onClick={() => setMessage("")}
                className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700"
              >
                View My Requests
              </Link>
            </section>
          </div>
        )}

        {error && !selectedWorker && (

          <div

            role="alert"

            className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"

          >

            {error}

          </div>

        )}

        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">

            <div className="relative">

              <Search

                size={18}

                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"

              />

              <input

                value={search}

                onChange={(event) => setSearch(event.target.value)}

                placeholder="Search skills or services"

                className={`${inputClass} pl-10`}

                aria-label="Search skills or services"

              />

            </div>

            <div className="relative">

              <MapPin

                size={18}

                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"

              />

              <input

                value={location}

                onChange={(event) => setLocation(event.target.value)}

                placeholder="City or service area"

                className={`${inputClass} pl-10`}

                aria-label="Filter by location"

              />
              {district && (
                <p className="mt-1 pl-10 text-xs font-medium text-slate-500">
                  Detected district: {district}
                </p>
              )}

            </div>

            <select

              value={category}

              onChange={(event) => setCategory(event.target.value)}

              className={inputClass}

              aria-label="Filter by category"

            >

              {categories.map((item) => (

                <option key={item} value={item}>

                  {item === "All" ? "All service categories" : item}

                </option>

              ))}

            </select>

            <select

              value={sortBy}

              onChange={(event) => setSortBy(event.target.value)}

              className={inputClass}

              aria-label="Sort workers"

            >

              <option value="recommended">Recommended</option>

              <option value="available">Available first</option>

              <option value="rating">Highest rated</option>

              <option value="price-low">Lowest price first</option>

              <option value="experience">Most experienced</option>

            </select>

          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">

            <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-slate-700">

              <input

                type="checkbox"

                checked={availableOnly}

                onChange={(event) => setAvailableOnly(event.target.checked)}

                className="h-4 w-4 rounded border-slate-300 accent-indigo-600"

              />

              <span className="flex items-center gap-2">

                <SlidersHorizontal size={16} />

                Available workers only

              </span>

            </label>

            <p className="text-sm text-slate-500">

              {filteredWorkers.length} worker

              {filteredWorkers.length === 1 ? "" : "s"} found

            </p>

          </div>

        </section>

        {filteredWorkers.length === 0 ? (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <UserRound size={40} className="mx-auto text-slate-400" />
            <h2 className="mt-4 text-xl font-bold text-slate-900">
              {workerLoadError ? "Workers could not be loaded" : "No workers found"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {workerLoadError ||
                "Try another search or location. Workers appear here after registering and receiving admin approval."}
            </p>

            <button

              type="button"

              onClick={() => {

                setSearch("");

                setLocation("");

                setCategory("All");

                setAvailableOnly(false);

                setSortBy("recommended");

              }}

              className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"

            >

              Clear Filters

            </button>

          </section>

        ) : (

          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

            {filteredWorkers.map((worker) => (

              <article

                key={worker.id}

                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"

              >

                <div className="p-5">

                  <div className="flex items-start gap-4">

                    {worker.photo ? (

                      <img

                        src={worker.photo}

                        alt={worker.name || "Worker"}

                        className="h-16 w-16 shrink-0 rounded-2xl object-cover"

                      />

                    ) : (

                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-lg font-extrabold text-indigo-700">

                        {worker.initials ||

                          worker.name?.slice(0, 2).toUpperCase() ||

                          "W"}

                      </div>

                    )}

                    <div className="min-w-0 flex-1">

                      <h2 className="break-words text-lg font-bold text-slate-900">

                        {worker.name || "Worker"}

                      </h2>

                      <p className="mt-1 text-sm text-indigo-600">

                        {worker.profession || worker.category || "Professional"}

                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">

                        <span className="inline-flex items-center gap-1 font-semibold text-amber-600">

                          <Star

                            size={15}

                            className="fill-amber-400 text-amber-400"

                          />

                          {Number(worker.rating || 0).toFixed(1)}

                        </span>

                        <span className="text-slate-400">

                          ({Array.isArray(worker.reviews) ? worker.reviews.length : 0} reviews)

                        </span>

                      </div>

                    </div>

                  </div>

                  <WorkerReviewList
                    reviews={worker.reviews}
                    workerName={worker.name}
                  />

                  <div className="mt-5 flex flex-wrap gap-2">

                    <span

                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${

                        worker.available

                          ? "bg-emerald-100 text-emerald-700"

                          : "bg-slate-100 text-slate-600"

                      }`}

                    >

                      {worker.available

                        ? "Available Today"

                        : "Not Available Today"}

                    </span>

                    <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">

                      {worker.category || "Other"}

                    </span>

                  </div>
                  {Array.isArray(worker.workingDays) &&
                    worker.workingDays.length > 0 && (
                      <p className="mt-3 text-xs text-slate-500">
                        Working days: {worker.workingDays.join(", ")}
                      </p>
                    )}

                  <p className="mt-4 line-clamp-3 min-h-12 text-sm leading-6 text-slate-600">

                    {worker.description ||

                      "Contact this professional to discuss your service needs."}

                  </p>

                  <div className="mt-5 space-y-3 text-sm text-slate-600">

                    <p className="flex items-start gap-2">

                      <MapPin

                        size={17}

                        className="mt-0.5 shrink-0 text-indigo-600"

                      />

                      <span>{worker.location || "Location not provided"}</span>

                    </p>

                    <p className="flex items-start gap-2">

                      <BriefcaseBusiness

                        size={17}

                        className="mt-0.5 shrink-0 text-indigo-600"

                      />

                      <span>{worker.experience || 0} years experience</span>

                    </p>

                    <p className="flex items-start gap-2">

                      <Clock3

                        size={17}

                        className="mt-0.5 shrink-0 text-indigo-600"

                      />

                      <span>

                        {worker.workingHours || "Hours not specified"}

                      </span>

                    </p>

                    {worker.phone && (

                      <p className="flex items-start gap-2">

                        <Phone

                          size={17}

                          className="mt-0.5 shrink-0 text-indigo-600"

                        />

                        <span>{worker.phone}</span>

                      </p>

                    )}

                  </div>

                  {Array.isArray(worker.skills) && worker.skills.length > 0 && (

                    <div className="mt-5 flex flex-wrap gap-2">

                      {worker.skills.slice(0, 4).map((skill, index) => (

                        <span

                          key={`${skill}-${index}`}

                          className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs text-slate-600"

                        >

                          {skill}

                        </span>

                      ))}

                    </div>

                  )}

                  <div className="mt-5 border-t border-slate-100 pt-4">

                    <p className="text-xs text-slate-500">Starting price</p>

                    <p className="mt-1 text-2xl font-extrabold text-slate-900">

                      ₹{Number(worker.price || 0).toLocaleString("en-IN")}

                    </p>

                  </div>

                </div>

                <div className="mt-auto border-t border-slate-100 p-5">

                  <button

                    type="button"

                    onClick={() => openRequest(worker)}

                    className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700"

                  >

                    Request Service

                  </button>

                </div>

              </article>

            ))}

          </section>

        )}

        {selectedWorker && (

          <div

            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"

            onMouseDown={(event) => {

              if (event.target === event.currentTarget) {

                setSelectedWorker(null);

                setError("");

              }

            }}

          >

            <section

              role="dialog"

              aria-modal="true"

              aria-labelledby="request-title"

              className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl sm:p-8"

            >

              <h2

                id="request-title"

                className="text-2xl font-extrabold text-slate-900"

              >

                Request a Service

              </h2>

              <p className="mt-2 text-sm text-slate-600">
                Contact request for{" "}

                <span className="font-semibold text-indigo-700">

                  {selectedWorker.name}

                </span>
              </p>
              <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50 p-3 text-sm text-indigo-900">
                <p>
                  <span className="font-semibold">Working days:</span>{" "}
                  {selectedWorker.workingDays?.length
                    ? selectedWorker.workingDays.join(", ")
                    : "Not specified"}
                </p>
                <p className="mt-1">
                  <span className="font-semibold">Working hours:</span>{" "}
                  {selectedWorker.workingHours || "Not specified"}
                </p>
                <p className="mt-2 text-xs leading-5 text-indigo-800">
                  Your selected date must be one of the worker&apos;s listed working days. The worker will confirm the exact time.
                </p>
              </div>

              {error && (

                <div

                  role="alert"

                  className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700"

                >

                  {error}

                </div>

              )}

              {!getCurrentUser() && (

                <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">

                  You must log in as a customer before submitting a request.{" "}

                  <Link to="/login" className="font-bold underline">

                    Log in

                  </Link>

                </p>

              )}

              <form onSubmit={submitRequest} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="bookingDate" className="mb-2 block text-sm font-semibold text-slate-700">
                    Booking Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="bookingDate"
                    type="date"
                    value={bookingDate}
                    min={(() => {
                      const today = new Date();
                      return [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");
                    })()}
                    onChange={(event) => setBookingDate(event.target.value)}
                    className={inputClass}
                    required
                  />
                  {bookingDate && (
                    <p
                      role={bookingAvailabilityMessage ? "alert" : "status"}
                      className={`mt-2 text-xs leading-5 ${
                        bookingAvailabilityMessage
                          ? "text-red-700"
                          : "text-emerald-700"
                      }`}
                    >
                      {bookingAvailabilityMessage ||
                        (selectedWorker.workingDays?.length
                          ? "This date matches the worker's listed working days."
                          : "The worker has not specified working days; confirm availability directly.")}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="bookingTime" className="mb-2 block text-sm font-semibold text-slate-700">
                    Preferred Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="bookingTime"
                    type="time"
                    value={bookingTime}
                    onChange={(event) => setBookingTime(event.target.value)}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="paymentMethod" className="mb-2 block text-sm font-semibold text-slate-700">
                    Preferred Payment Method <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="paymentMethod"
                    value={paymentMethod}
                    onChange={(event) => {
                      setPaymentMethod(event.target.value);
                    }}
                    className={inputClass}
                    required
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                  </select>
                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    This records your preferred offline payment method. Pay the worker directly after service; this website does not collect payments.
                  </p>
                </div>

                <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
                  <p className="text-sm font-medium text-slate-600">Estimated Starting Price</p>
                  <p className="mt-1 text-2xl font-extrabold text-indigo-700">
                    ₹{Number(selectedWorker?.price || 0).toLocaleString("en-IN")}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Final charges may depend on the work required.</p>
                </div>

                <div>

                  <label htmlFor="requestPhone" className="mb-2 block text-sm font-semibold text-slate-700">
                    Phone Number <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="requestPhone"
                    type="tel"
                    autoComplete="tel"
                    maxLength={20}
                    value={customerPhone}
                    onChange={(event) => setCustomerPhone(event.target.value)}
                    className={inputClass}
                    required
                    placeholder="Enter your contact number"
                  />

                </div>

                <div>

                  <label htmlFor="requestAddress" className="mb-2 block text-sm font-semibold text-slate-700">
                    Full Service Address <span className="text-red-500">*</span>
                  </label>

                  <textarea

                    id="requestAddress"
                    value={requestLocation}

                    onChange={(event) => setRequestLocation(event.target.value)}

                    className={inputClass}

                    rows={3}

                    placeholder="House number, street, locality, city, and landmark"

                    required
                    minLength={5}

                  />

                </div>

                <div>
                  <label htmlFor="requestDetails" className="mb-2 block text-sm font-semibold text-slate-700">
                    Describe Your Requirement <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="requestDetails"
                    value={requestDetails}
                    onChange={(event) => setRequestDetails(event.target.value)}
                    className={inputClass}
                    rows={4}
                    placeholder="Explain the work, preferred date, and other details..."
                    required
                    minLength={5}
                  />
                </div>

                <div className="flex flex-col-reverse gap-3 sm:flex-row">

                  <button

                    type="button"

                    onClick={() => {

                      setSelectedWorker(null);

                      setError("");

                    }}

                    className="flex-1 rounded-xl border border-slate-200 px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50"

                  >

                    Cancel

                  </button>

                  <button

                    type="submit"

                    disabled={submitting}

                    className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"

                  >

                    {submitting ? "Confirming Booking..." : "Confirm Booking"}

                  </button>

                </div>

              </form>

            </section>

          </div>

        )}

      </div>

    </main>

  );

}