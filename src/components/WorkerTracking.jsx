

import { useEffect, useMemo, useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import {

  LayoutDashboard,

  UserRound,

  CalendarDays,

  BriefcaseBusiness,

  Star,

  IndianRupee,

  Clock,

  MapPin,

  Phone,

  CheckCircle2,

  XCircle,

  PlayCircle,

  History,

  LogOut,

  Menu,

  X,

  Save,

  Camera,

  Search,

  Wallet,

  TrendingUp,

  CircleDollarSign,

  Settings,

  AlertCircle,
  RefreshCw,
  Flag,
  ShieldCheck,

} from "lucide-react";



import {

  getCurrentUser,

  getWorkerProfile,

  updateWorkerProfile,
  logoutUser,
  getWorkerServiceRequests,
  getWorkerReviews,
  updateRequestStatus,
  markRequestPaymentReceived,
  submitWorkerCommission,
  getCommissionPaymentSettings,
  uploadWorkerLicense,
} from "../lib/auth";
import WorkerReports from "./WorkerReports";



const STORAGE_KEY = "seekyourneed_worker_settings";



const categories = [

  "Plumbing",

  "Electrical",

  "Cleaning",

  "Painting",

  "Carpentry",

  "Home Repair",

  "IT Support",

  "Gardening",

  "Beauty and Wellness",

  "Other",

];



const initialProfile = {

  name: "",

  photo: "",

  phone: "",

  category: "Other",

  skills: [],

  experience: 0,

  description: "",

  location: "",

  workingLocations: [],

  price: 0,

  available: false,

  workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],

  workingHours: "9:00 AM - 6:00 PM",

  rating: 0,

  reviews: [],

};



const inputClass =

  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";



const currency = (amount) =>

  "₹" +

  Number(amount || 0).toLocaleString("en-IN", {

    maximumFractionDigits: 2,

  });



function formatDate(value) {

  if (!value) return "Not specified";



  const date = new Date(value);



  if (Number.isNaN(date.getTime())) return "Not specified";



  return date.toLocaleDateString("en-IN", {

    day: "numeric",

    month: "short",

    year: "numeric",

  });

}



function formatMonth(date) {

  return date.toLocaleDateString("en-IN", {

    month: "short",

    year: "numeric",

  });

}



function getBookingDate(job) {

  return job.bookingDate || job.scheduledDate || job.createdAt || "";

}



function getJobAmount(job, profile) {

  return Number(

    job.amount ?? job.agreedPrice ?? job.price ?? profile.price ?? 0

  );

}



function badgeStyle(status) {

  const styles = {

    Pending: "bg-amber-50 text-amber-700",

    Accepted: "bg-blue-50 text-blue-700",

    "In Progress": "bg-violet-50 text-violet-700",

    Completed: "bg-emerald-50 text-emerald-700",

    Rejected: "bg-red-50 text-red-700",

    Cancelled: "bg-slate-100 text-slate-600",

  };



  return styles[status] || styles.Pending;

}



function StatCard({ title, value, detail, icon: Icon, color }) {

  return (

    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-start justify-between gap-3">

        <div className="min-w-0">

          <p className="text-sm font-medium text-slate-500">{title}</p>

          <p className="mt-3 break-words text-3xl font-extrabold tracking-tight text-slate-900">

            {value}

          </p>

        </div>

        <div className={`rounded-xl p-3 ${color}`}>

          <Icon size={23} />

        </div>

      </div>

      <p className="mt-3 text-xs leading-5 text-slate-500">{detail}</p>

    </article>

  );

}



function WorkerLicenseUpload({ onUploaded }) {
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleUpload() {
    setError("");
    setBusy(true);
    try {
      const licensePath = await uploadWorkerLicense(file);
      onUploaded(licensePath);
    } catch (uploadError) {
      setError(uploadError.message || "Unable to upload your license.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
      <h2 className="font-bold text-slate-900">Upload your labour license</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">
        A license is required for admin verification. The file is private and only admins can view it.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          onChange={(event) => {
            setFile(event.target.files?.[0] || null);
            setError("");
          }}
          className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm sm:max-w-md"
        />
        <button
          type="button"
          onClick={handleUpload}
          disabled={!file || busy}
          className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Uploading..." : "Upload license"}
        </button>
      </div>
      <p className="mt-2 text-xs text-slate-500">PDF, JPG, or PNG · maximum 10 MB.</p>
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}

export default function WorkerTracking() {

  const navigate = useNavigate();

  const [user] = useState(() => getCurrentUser());



  const [profile, setProfile] = useState(initialProfile);

  const [jobs, setJobs] = useState([]);

  const [activePage, setActivePage] = useState("Dashboard");

  const [mobileMenu, setMobileMenu] = useState(false);

  const [notice, setNotice] = useState("");

  const [error, setError] = useState("");

  const [busyId, setBusyId] = useState("");
  const [commissionJob, setCommissionJob] = useState(null);
  const [commissionReference, setCommissionReference] = useState("");
  const [commissionPaymentSettings, setCommissionPaymentSettings] = useState(null);
  const [commissionPaymentMethod, setCommissionPaymentMethod] = useState("UPI");
  const [commissionDetailsLoading, setCommissionDetailsLoading] = useState(false);

  const [historySearch, setHistorySearch] = useState("");

  const [historyStatus, setHistoryStatus] = useState("All");

  const [earningsPeriod, setEarningsPeriod] = useState("monthly");



  const [settings, setSettings] = useState(() => {

    try {

      const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");

      return user?.id ? all[user.id] || {} : {};

    } catch {

      return {};

    }

  });



async function refreshDashboard() {

    if (!user?.id) return;



    const savedProfile = getWorkerProfile(user.id);



    let reviews = [];
    try {
      reviews = await getWorkerReviews(user.id);
    } catch (err) {
      setError(err.message || "Could not load customer reviews.");
    }

    setProfile({
      ...initialProfile,
      ...(savedProfile || {}),
      ...settings,
      name: settings.name || savedProfile?.name || user.name || "",
      reviews,

      workingDays:

        settings.workingDays ||

        savedProfile?.workingDays ||

        initialProfile.workingDays,

      workingLocations:

        settings.workingLocations ||

        savedProfile?.workingLocations ||

        [],

      skills:

        settings.skills ||

        savedProfile?.skills ||

        [],

    });



try {
  setJobs(await getWorkerServiceRequests(user.id));
} catch (err) {
  setError(err.message || "Could not load your bookings.");
  setJobs([]);
}

  }



  useEffect(() => {

    if (!user?.id) return;



    refreshDashboard();



    const refresh = () => refreshDashboard();



    window.addEventListener("storage", refresh);

    window.addEventListener("seekyourneed-workers-updated", refresh);



    return () => {

      window.removeEventListener("storage", refresh);

      window.removeEventListener("seekyourneed-workers-updated", refresh);

    };

  }, [user?.id]);



  const completedJobs = jobs.filter((job) => job.status === "Completed");

  const pendingJobs = jobs.filter((job) => job.status === "Pending");

  const activeJobs = jobs.filter(

    (job) => job.status === "Accepted" || job.status === "In Progress"

  );



  const todayString = new Date().toDateString();



  const todayBookings = jobs.filter((job) => {

    const date = getBookingDate(job);

    return date && new Date(date).toDateString() === todayString;

  });



  const reviews = Array.isArray(profile.reviews) ? profile.reviews : [];



  const averageRating = reviews.length

    ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) /

      reviews.length

    : Number(profile.rating || 0);



  const totalEarnings = completedJobs.reduce(

    (sum, job) => sum + getJobAmount(job, profile),

    0

  );



  const monthlyEarnings = completedJobs

    .filter((job) => {

      const date = getBookingDate(job);

      if (!date) return false;



      const value = new Date(date);

      const now = new Date();



      return (

        value.getFullYear() === now.getFullYear() &&

        value.getMonth() === now.getMonth()

      );

    })

    .reduce((sum, job) => sum + getJobAmount(job, profile), 0);



  const dailyEarnings = completedJobs

    .filter((job) => {

      const date = getBookingDate(job);

      return date && new Date(date).toDateString() === todayString;

    })

    .reduce((sum, job) => sum + getJobAmount(job, profile), 0);



  const earningsByMonth = useMemo(() => {

    const map = new Map();



    completedJobs.forEach((job) => {

      const date = new Date(getBookingDate(job) || job.createdAt);



      if (Number.isNaN(date.getTime())) return;



      const key = `${date.getFullYear()}-${date.getMonth()}`;

      const existing = map.get(key) || {

        label: formatMonth(date),

        amount: 0,

        count: 0,

      };



      existing.amount += getJobAmount(job, profile);

      existing.count += 1;

      map.set(key, existing);

    });



    return [...map.values()].slice(-6).reverse();

  }, [jobs, profile.price]);



  const filteredHistory = useMemo(() => {

    const query = historySearch.toLowerCase().trim();



    return [...jobs]

      .filter((job) => {

        const matchesStatus =

          historyStatus === "All" || job.status === historyStatus;



        const searchable = [

          job.customerName,

          job.serviceName,

          job.location,

          job.details,

          job.status,

        ]

          .filter(Boolean)

          .join(" ")

          .toLowerCase();



        return matchesStatus && (!query || searchable.includes(query));

      })

      .sort(

        (a, b) =>

          new Date(b.createdAt || 0).getTime() -

          new Date(a.createdAt || 0).getTime()

      );

  }, [jobs, historySearch, historyStatus]);



  function showNotice(text) {

    setNotice(text);

    setError("");

  }



async function saveProfileData(nextProfile) {

    if (!user?.id) {

      throw new Error("Please log in again.");

    }



const saved = await updateWorkerProfile({ ...nextProfile, userId: user.id, id: user.id });



    const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");

    all[user.id] = {

      ...all[user.id],

      ...nextProfile,
      photo: saved.photo || nextProfile.photo || "",

    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));



    setSettings((previous) => ({
      ...previous,
      ...nextProfile,
      photo: saved.photo || nextProfile.photo || "",
    }));

    setProfile((previous) => ({ ...previous, ...nextProfile, ...saved }));



    return saved;

  }



async function changeAvailability(event) {

    const available = event.target.checked;



    try {

await saveProfileData({

        ...profile,

        available,

        availableToday: available,

      });



      showNotice(

        available

          ? "You are available for jobs today."

          : "You are now marked unavailable."

      );

    } catch (err) {

      setError(err.message || "Could not update availability.");

    }

  }



async function changeJobStatus(job, status) {
    setNotice("");

    setError("");

    setBusyId(job.id);



    try {

const updated = await updateRequestStatus(job.id, status);



      setJobs((previous) =>

        previous.map((item) =>

          item.id === job.id ? { ...item, ...updated } : item

        )

      );



      showNotice(`Booking status updated to ${status}.`);

    } catch (err) {
      const message = err.message || "Could not update booking status.";
      if (status === "Accepted" && message.toLowerCase().includes("commission")) {
        window.alert(
          "Pay your pending 5% commission to the admin and wait for confirmation before accepting another job."
        );
        setError("");
      } else {
        setError(message);
      }
    } finally {
      setBusyId("");
    }
  }

async function confirmPaymentReceived(job) {
    setNotice("");
    setError("");
    setBusyId(job.id);

    try {
      const updated = await markRequestPaymentReceived(job.id);
      setJobs((previous) =>
        previous.map((item) =>
          item.id === job.id ? { ...item, ...updated } : item
        )
      );
      await openCommissionModal(updated);
      showNotice("Payment marked as received. Please submit the 5% commission.");
    } catch (err) {
      setError(err.message || "Could not update payment status.");
    } finally {
      setBusyId("");
    }
  }

  async function openCommissionModal(job) {
    setCommissionJob(job);
    setCommissionReference(
      job.commissionStatus === "Rejected"
        ? ""
        : job.commissionPaymentReference || ""
    );
    setCommissionPaymentSettings(null);
    setCommissionDetailsLoading(true);
    setError("");

    try {
      const settings = await getCommissionPaymentSettings();
      setCommissionPaymentSettings(settings);
      setCommissionPaymentMethod(
        job.commissionPaymentMethod ||
          (settings.upiId && settings.upiAccountName ? "UPI" : "Bank Transfer")
      );
    } catch (err) {
      setError(err.message || "Unable to load admin payment details.");
    } finally {
      setCommissionDetailsLoading(false);
    }
  }

  async function submitCommissionPayment(event) {
    event.preventDefault();
    if (!commissionJob) return;

    setBusyId(commissionJob.id);
    setError("");
    setNotice("");
    try {
      const updated = await submitWorkerCommission(
        commissionJob.id,
        commissionPaymentMethod,
        commissionReference
      );
      setJobs((previous) =>
        previous.map((item) =>
          item.id === commissionJob.id ? { ...item, ...updated } : item
        )
      );
      setCommissionJob(updated);
      showNotice(
        "Commission payment submitted. It will start a new job after admin verification."
      );
    } catch (err) {
      setError(err.message || "Could not submit commission payment.");
    } finally {
      setBusyId("");
    }
  }

  function logout() {

    logoutUser();

    navigate("/worker-login", { replace: true });

  }



  if (!user) {

    return (

      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-5">

        <section className="max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">

          <BriefcaseBusiness className="mx-auto text-indigo-600" size={40} />

          <h1 className="mt-4 text-2xl font-bold">Worker Login Required</h1>

          <p className="mt-2 text-sm text-slate-500">

            Log in to manage your professional dashboard.

          </p>

          <Link

            to="/worker-login"

            className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white"

          >

            Worker Login

          </Link>

        </section>

      </main>

    );

  }



  if (user.role && user.role !== "worker") {

    return (

      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-5">

        <section className="max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">

          <h1 className="text-2xl font-bold">Worker Account Required</h1>

          <p className="mt-2 text-sm text-slate-500">

            Please use your worker account to access this dashboard.

          </p>

          <Link

            to="/worker-login"

            className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white"

          >

            Worker Login

          </Link>

        </section>

      </main>

    );

  }



  const workerProfile = user?.id ? getWorkerProfile(user.id) : null;

  const verificationStatus =
    workerProfile?.verificationStatus ||
    (workerProfile?.verified === true ? "approved" : "pending");

  if (
    user?.role === "worker" &&
    (verificationStatus !== "approved" || workerProfile?.verified !== true)
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
        <section className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <ShieldCheck className="mx-auto text-amber-500" size={42} />
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            Worker Verification Required
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            {verificationStatus === "rejected"
              ? "Your application was rejected. Please contact the administrator."
              : "Your application is awaiting admin approval. You can access your dashboard after verification."}
          </p>
          <button
            type="button"
            onClick={() => {
              logoutUser();
              navigate("/worker-login", { replace: true });
            }}
            className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
          >
            Back to Worker Login
          </button>
        </section>
      </main>
    );
  }

  const navItems = [

    { label: "Dashboard", icon: LayoutDashboard },

    { label: "My Profile", icon: UserRound },

    { label: "Availability", icon: CalendarDays },

    { label: "Job Requests", icon: BriefcaseBusiness },

    { label: "Booking History", icon: History },

    { label: "Ratings & Reviews", icon: Star },

    { label: "Reports", icon: Flag },

    { label: "Earnings & Payments", icon: Wallet },

  ];



  function navigatePage(page) {

    setActivePage(page);

    setMobileMenu(false);

    setNotice("");

    setError("");

  }



  function renderJobCard(job) {

    const date = getBookingDate(job);

    const time = job.bookingTime || job.scheduledTime || "";

    const busy = busyId === job.id;



    return (

      <article

        key={job.id}

        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"

      >

        <div className="flex flex-wrap items-start justify-between gap-3">

          <div>

            <p className="text-xs text-slate-400">

              Booking #{String(job.id).slice(0, 10)}

            </p>

            <h3 className="mt-1 text-lg font-bold text-slate-900">

              {job.serviceName || job.service || "Service Request"}

            </h3>

            <p className="mt-1 text-sm text-slate-500">

              {job.customerName || "Customer"}

            </p>

          </div>



          <span

            className={`rounded-full px-3 py-1.5 text-xs font-bold ${badgeStyle(

              job.status

            )}`}

          >

            {job.status || "Pending"}

          </span>

        </div>



        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Detail icon={MapPin} label="Location" value={job.location || "Not provided"} />
          <Detail icon={Phone} label="Customer phone" value={job.customerPhone || "Not provided"} />
          <Detail icon={CalendarDays} label="Date" value={formatDate(date)} />

          <Detail icon={Clock} label="Time" value={time || "Not specified"} />

          <Detail

            icon={IndianRupee}

            label="Estimated charge"

            value={currency(getJobAmount(job, profile))}

          />

        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <CircleDollarSign size={18} className="text-emerald-600" />
            <span>
              Payment: {job.paymentMethod || job.paymentType || "Not specified"} ·{" "}
              {job.paymentStatus || "Pending"}
              {job.commissionStatus &&
                job.commissionStatus !== "Not Due" &&
                ` · Commission ${job.commissionStatus}`}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {job.status === "Completed" &&
              (job.paymentStatus || "Pending") === "Pending" && (
              <ActionButton
                disabled={busy}
                onClick={() => confirmPaymentReceived(job)}
                color="green"
                icon={CheckCircle2}
              >
                Mark Payment Received
              </ActionButton>
            )}
            {["Pending", "Submitted", "Rejected"].includes(job.commissionStatus) && (
              <ActionButton
                disabled={busy}
                onClick={() => openCommissionModal(job)}
                color="blue"
                icon={IndianRupee}
              >
                {job.commissionStatus === "Submitted"
                  ? "View Commission Status"
                  : job.commissionStatus === "Rejected"
                    ? `Resubmit ${currency(job.workerCommissionAmount)} Commission`
                    : `Pay ${currency(job.workerCommissionAmount)} Commission`}
              </ActionButton>
            )}
          </div>
        </div>


        {job.details && (

          <div className="mt-4 rounded-xl bg-slate-50 p-4">

            <p className="text-xs font-semibold text-slate-500">

              Customer requirements

            </p>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">

              {job.details}

            </p>

          </div>

        )}



        <div className="mt-5 flex flex-wrap gap-2">

          {job.status === "Pending" && (

            <>

              <ActionButton

                disabled={busy}

                onClick={() => changeJobStatus(job, "Accepted")}

                color="green"

                icon={CheckCircle2}

              >

                Accept Job

              </ActionButton>

              <ActionButton

                disabled={busy}

                onClick={() => changeJobStatus(job, "Rejected")}

                color="red"

                icon={XCircle}

              >

                Reject Job

              </ActionButton>

            </>

          )}



          {job.status === "Accepted" && (

            <ActionButton

              disabled={busy}

              onClick={() => changeJobStatus(job, "In Progress")}

              color="purple"

              icon={PlayCircle}

            >

              Start Job

            </ActionButton>

          )}



          {job.status === "In Progress" && (

            <ActionButton

              disabled={busy}

              onClick={() => changeJobStatus(job, "Completed")}

              color="green"

              icon={CheckCircle2}

            >

              Mark Completed

            </ActionButton>

          )}



          {busy && (

            <span className="self-center text-xs text-slate-500">

              Updating booking...

            </span>

          )}

        </div>

      </article>

    );

  }



  return (

    <div className="min-h-screen bg-slate-50 text-slate-900">

      {mobileMenu && (

        <button

          aria-label="Close menu backdrop"

          onClick={() => setMobileMenu(false)}

          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"

        />

      )}



      <aside

        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${

          mobileMenu ? "translate-x-0" : "-translate-x-full"

        }`}

      >

        <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-6">

          <div className="rounded-xl bg-indigo-600 p-3 text-white">

            <BriefcaseBusiness size={23} />

          </div>

          <div>

            <p className="text-lg font-extrabold tracking-tight">SeekYourNeed</p>

            <p className="text-xs text-slate-500">Worker workspace</p>

          </div>

          <button

            className="ml-auto rounded-lg p-2 text-slate-500 lg:hidden"

            onClick={() => setMobileMenu(false)}

            aria-label="Close navigation"

          >

            <X size={20} />

          </button>

        </div>



        <div className="border-b border-slate-100 p-5">

          <div className="flex items-center gap-3">

            {profile.photo ? (

              <img

                src={profile.photo}

                alt="Worker"

                className="h-12 w-12 rounded-xl object-cover"

              />

            ) : (

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 font-bold text-indigo-700">

                {(profile.name || user.name || "W")

                  .split(" ")

                  .map((part) => part[0])

                  .join("")

                  .slice(0, 2)

                  .toUpperCase()}

              </div>

            )}

            <div className="min-w-0">

              <p className="truncate text-sm font-bold">

                {profile.name || user.name}

              </p>

              <p className="mt-1 truncate text-xs text-slate-500">

                {profile.profession || profile.category || "Service Worker"}

              </p>

            </div>

          </div>

        </div>



        <nav className="flex-1 space-y-1 overflow-y-auto p-4">

          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-widest text-slate-400">

            Workspace

          </p>

          {navItems.map(({ label, icon: Icon }) => (

            <button

              key={label}

              onClick={() => navigatePage(label)}

              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${

                activePage === label

                  ? "bg-indigo-600 text-white shadow-sm"

                  : "text-slate-600 hover:bg-slate-100"

              }`}

            >

              <Icon size={19} />

              <span className="flex-1">{label}</span>

              {label === "Job Requests" && pendingJobs.length > 0 && (

                <span

                  className={`rounded-full px-2 py-0.5 text-xs ${

                    activePage === label

                      ? "bg-white/20 text-white"

                      : "bg-amber-100 text-amber-800"

                  }`}

                >

                  {pendingJobs.length}

                </span>

              )}

            </button>

          ))}

        </nav>



        <div className="border-t border-slate-100 p-4">

          <button

            onClick={logout}

            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-600 hover:bg-red-50 hover:text-red-700"

          >

            <LogOut size={19} />

            Log out

          </button>

        </div>

      </aside>



      <div className="min-h-screen lg:pl-72">

        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-4 backdrop-blur sm:px-7">

          <div className="flex items-center gap-3">

            <button

              onClick={() => setMobileMenu(true)}

              className="rounded-xl border border-slate-200 p-2 lg:hidden"

              aria-label="Open navigation"

            >

              <Menu size={21} />

            </button>

            <div>

              <p className="text-xs font-semibold text-indigo-600">

                WORKER PORTAL

              </p>

              <h1 className="mt-1 text-lg font-extrabold">{activePage}</h1>

            </div>

          </div>



          <div className="flex items-center gap-3">

            <span

              className={`hidden rounded-full px-3 py-2 text-xs font-bold sm:inline-flex ${

                profile.available

                  ? "bg-emerald-50 text-emerald-700"

                  : "bg-slate-100 text-slate-600"

              }`}

            >

              {profile.available ? "Available today" : "Unavailable"}

            </span>

            <button

              onClick={refreshDashboard}

              title="Refresh dashboard"

              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"

            >

              <RefreshCw size={18} />

            </button>

          </div>

        </header>



        <main className="mx-auto max-w-7xl p-4 sm:p-7">
          {!profile.licensePath && (
            <WorkerLicenseUpload
              onUploaded={(licensePath) =>
                setProfile((current) => ({ ...current, licensePath }))
              }
            />
          )}

          {notice && (

            <div

              role="status"

              className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"

            >

              {notice}

            </div>

          )}



          {error && (

            <div

              role="alert"

              className="mb-5 flex gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"

            >

              <AlertCircle size={18} className="shrink-0" />

              {error}

            </div>

          )}



          {activePage === "Dashboard" && (

            <>

              <div className="mb-7 flex flex-wrap items-center justify-between gap-4">

                <div>

                  <h2 className="text-2xl font-extrabold">

                    Dashboard Overview

                  </h2>

                  <p className="mt-2 text-sm text-slate-500">

                    Here is your work performance and booking summary.

                  </p>

                </div>

                <button

                  onClick={() => navigatePage("Job Requests")}

                  className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"

                >

                  View Job Requests

                </button>

              </div>



              <section className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

                <StatCard

                  title="Total Jobs Received"

                  value={jobs.length}

                  detail="All bookings assigned to you"

                  icon={BriefcaseBusiness}

                  color="bg-indigo-50 text-indigo-700"

                />

                <StatCard

                  title="Completed Jobs"

                  value={completedJobs.length}

                  detail="Successfully completed"

                  icon={CheckCircle2}

                  color="bg-emerald-50 text-emerald-700"

                />

                <StatCard

                  title="Pending Jobs"

                  value={pendingJobs.length}

                  detail="Awaiting your response"

                  icon={Clock}

                  color="bg-amber-50 text-amber-700"

                />

                <StatCard

                  title="Today's Bookings"

                  value={todayBookings.length}

                  detail="Based on the recorded booking date, or request date when no booking date exists"

                  icon={CalendarDays}

                  color="bg-blue-50 text-blue-700"

                />

                <StatCard

                  title="Average Customer Rating"

                  value={`${averageRating.toFixed(1)} / 5`}

                  detail={`${reviews.length} customer review(s)`}

                  icon={Star}

                  color="bg-yellow-50 text-yellow-700"

                />

                <StatCard

                  title="Completed Job Earnings"

                  value={currency(totalEarnings)}

                  detail="Calculated from completed jobs"

                  icon={IndianRupee}

                  color="bg-violet-50 text-violet-700"

                />

              </section>



              <section className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

                <div className="flex flex-wrap items-center justify-between gap-4">

                  <div>

                    <h3 className="text-lg font-bold">Job Availability</h3>

                    <p className="mt-1 text-sm text-slate-500">

                      Control whether customers see you as available today.

                    </p>

                  </div>

                  <label className="flex cursor-pointer items-center gap-3">

                    <span className="text-sm font-semibold">

                      {profile.available ? "Available" : "Unavailable"}

                    </span>

                    <input

                      type="checkbox"

                      checked={Boolean(profile.available)}

                      onChange={changeAvailability}

                      className="peer sr-only"

                    />

                    <span className="relative h-8 w-14 rounded-full bg-slate-300 transition peer-checked:bg-emerald-500 after:absolute after:left-1 after:top-1 after:h-6 after:w-6 after:rounded-full after:bg-white after:shadow after:transition-all peer-checked:after:translate-x-6" />

                  </label>

                </div>

              </section>



              <section className="mb-7 grid gap-6 xl:grid-cols-2">

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                  <div className="mb-5 flex items-center justify-between">

                    <div>

                      <h3 className="font-bold">New Job Requests</h3>

                      <p className="mt-1 text-xs text-slate-500">

                        Respond to customers

                      </p>

                    </div>

                    <button

                      onClick={() => navigatePage("Job Requests")}

                      className="text-sm font-semibold text-indigo-600"

                    >

                      View all

                    </button>

                  </div>



                  {pendingJobs.length === 0 ? (

                    <EmptyState text="No new requests at the moment." />

                  ) : (

                    <div className="space-y-4">

                      {pendingJobs.slice(0, 3).map(renderJobCard)}

                    </div>

                  )}

                </div>



                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                  <div className="mb-5 flex items-center justify-between">

                    <div>

                      <h3 className="font-bold">Earnings Summary</h3>

                      <p className="mt-1 text-xs text-slate-500">

                        Completed jobs only

                      </p>

                    </div>

                    <button

                      onClick={() => navigatePage("Earnings & Payments")}

                      className="text-sm font-semibold text-indigo-600"

                    >

                      View details

                    </button>

                  </div>



                  <div className="rounded-xl bg-indigo-50 p-5">

                    <p className="text-sm text-indigo-700">Total earnings</p>

                    <p className="mt-2 text-3xl font-extrabold text-indigo-950">

                      {currency(totalEarnings)}

                    </p>

                  </div>



                  <div className="mt-4 grid grid-cols-2 gap-3">

                    <div className="rounded-xl bg-slate-50 p-4">

                      <p className="text-xs text-slate-500">Today</p>

                      <p className="mt-2 font-bold">{currency(dailyEarnings)}</p>

                    </div>

                    <div className="rounded-xl bg-slate-50 p-4">

                      <p className="text-xs text-slate-500">This month</p>

                      <p className="mt-2 font-bold">{currency(monthlyEarnings)}</p>

                    </div>

                  </div>

                </div>

              </section>



              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                <div className="mb-5 flex items-center justify-between">

                  <div>

                    <h3 className="font-bold">Recent Booking History</h3>

                    <p className="mt-1 text-xs text-slate-500">

                      Latest customer requests

                    </p>

                  </div>

                  <button

                    onClick={() => navigatePage("Booking History")}

                    className="text-sm font-semibold text-indigo-600"

                  >

                    View history

                  </button>

                </div>



                {jobs.length === 0 ? (

                  <EmptyState text="Your bookings will appear here." />

                ) : (

                  <div className="space-y-4">

                    {[...jobs]

                      .sort(

                        (a, b) =>

                          new Date(b.createdAt || 0) -

                          new Date(a.createdAt || 0)

                      )

                      .slice(0, 3)

                      .map(renderJobCard)}

                  </div>

                )}

              </section>

            </>

          )}



          {activePage === "My Profile" && (

            <ProfilePage

              profile={profile}

              onSave={async (updated) => {
                try {
                  await saveProfileData(updated);
                  showNotice("Profile saved successfully.");
                } catch (err) {
                  setError(err.message || "Could not save profile.");

                }

              }}

            />

          )}



          {activePage === "Availability" && (

            <AvailabilityPage

              profile={profile}

              onSave={async (updated) => {
                try {
                  await saveProfileData(updated);
                  showNotice("Availability settings saved.");
                } catch (err) {
                  setError(err.message || "Could not save availability.");

                }

              }}

            />

          )}



          {activePage === "Job Requests" && (

            <section>

              <PageHeading

                title="Job Requests"

                subtitle="Accept or reject incoming requests and update job progress."

              />

              {jobs.length === 0 ? (

                <EmptyState text="No jobs have been assigned to your account yet." />

              ) : (

                <div className="space-y-4">

                  {[...jobs]

                    .sort(

                      (a, b) =>

                        new Date(b.createdAt || 0) -

                        new Date(a.createdAt || 0)

                    )

                    .map(renderJobCard)}

                </div>

              )}

            </section>

          )}



          {activePage === "Booking History" && (

            <section>

              <PageHeading

                title="Booking History"

                subtitle="Search past and current bookings and filter by status."

              />

              <div className="mb-5 grid gap-3 sm:grid-cols-2">

                <div className="relative">

                  <Search

                    size={17}

                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"

                  />

                  <input

                    value={historySearch}

                    onChange={(event) => setHistorySearch(event.target.value)}

                    className={`${inputClass} pl-10`}

                    placeholder="Search customer, service, location"

                  />

                </div>

                <select

                  value={historyStatus}

                  onChange={(event) => setHistoryStatus(event.target.value)}

                  className={inputClass}

                >

                  {[

                    "All",

                    "Pending",

                    "Accepted",

                    "In Progress",

                    "Completed",

                    "Rejected",

                    "Cancelled",

                  ].map((status) => (

                    <option key={status}>{status}</option>

                  ))}

                </select>

              </div>

              <p className="mb-4 text-sm text-slate-500">

                {filteredHistory.length} booking(s)

              </p>

              {filteredHistory.length === 0 ? (

                <EmptyState text="No bookings match your filters." />

              ) : (

                <div className="space-y-4">

                  {filteredHistory.map(renderJobCard)}

                </div>

              )}

            </section>

          )}



          {activePage === "Ratings & Reviews" && (

            <section>

              <PageHeading

                title="Ratings & Reviews"

                subtitle="Your customer feedback and professional reputation."

              />



              <div className="mb-6 grid gap-4 sm:grid-cols-2">

                <StatCard

                  title="Average Rating"

                  value={`${averageRating.toFixed(1)} / 5`}

                  detail="Based on saved customer reviews"

                  icon={Star}

                  color="bg-amber-50 text-amber-700"

                />

                <StatCard

                  title="Completed Jobs"

                  value={completedJobs.length}

                  detail="Jobs marked completed"

                  icon={CheckCircle2}

                  color="bg-emerald-50 text-emerald-700"

                />

              </div>



              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                <h3 className="mb-5 font-bold">Customer Feedback</h3>

                {reviews.length === 0 ? (

                  <EmptyState text="No customer reviews have been received yet." />

                ) : (

                  <div className="space-y-4">

                    {[...reviews].reverse().map((review) => (

                      <article

                        key={review.id}

                        className="rounded-xl border border-slate-100 p-4"

                      >

                        <div className="flex flex-wrap items-center justify-between gap-3">

                          <p className="font-bold">

                            {review.customerName || "Customer"}

                          </p>

                          <span className="inline-flex items-center gap-1 text-sm font-semibold text-amber-600">

                            <Star size={15} className="fill-amber-400" />

                            {Number(review.rating || 0)}/5

                          </span>

                        </div>

                        <p className="mt-3 text-sm leading-6 text-slate-600">

                          {review.comment || "No written comment."}

                        </p>

                        <p className="mt-3 text-xs text-slate-400">

                          {formatDate(review.createdAt)}

                        </p>

                      </article>

                    ))}

                  </div>

                )}

              </div>

            </section>

          )}



{activePage === "Reports" && (
  <WorkerReports workerId={user.id} jobs={jobs} />
)}

{activePage === "Earnings & Payments" && (

            <section>

              <PageHeading

                title="Earnings & Payments"

                subtitle="Track estimated earnings from completed jobs."

              />



              <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

                <StatCard

                  title="Total Earnings"

                  value={currency(totalEarnings)}

                  detail="All completed jobs"

                  icon={Wallet}

                  color="bg-indigo-50 text-indigo-700"

                />

                <StatCard

                  title="Today's Earnings"

                  value={currency(dailyEarnings)}

                  detail="Completed jobs dated today"

                  icon={IndianRupee}

                  color="bg-emerald-50 text-emerald-700"

                />

                <StatCard

                  title="Monthly Earnings"

                  value={currency(monthlyEarnings)}

                  detail="Completed jobs dated this month"

                  icon={TrendingUp}

                  color="bg-violet-50 text-violet-700"

                />

              </div>



              <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

                  <h3 className="font-bold">Monthly Earnings Summary</h3>

                  <span className="text-xs text-slate-500">

                    Up to 6 recorded months

                  </span>

                </div>



                {earningsByMonth.length === 0 ? (

                  <EmptyState text="Earnings will appear when you complete jobs." />

                ) : (

                  <div className="space-y-5">

                    {earningsByMonth.map((month) => {

                      const maximum = Math.max(

                        ...earningsByMonth.map((item) => item.amount),

                        1

                      );



                      return (

                        <div key={month.label}>

                          <div className="mb-2 flex items-center justify-between gap-3 text-sm">

                            <span className="font-semibold">{month.label}</span>

                            <span className="text-slate-600">

                              {currency(month.amount)} · {month.count} jobs

                            </span>

                          </div>

                          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">

                            <div

                              className="h-full rounded-full bg-indigo-600"

                              style={{

                                width: `${(month.amount / maximum) * 100}%`,

                              }}

                            />

                          </div>

                        </div>

                      );

                    })}

                  </div>

                )}

              </div>



              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                <h3 className="mb-5 font-bold">Completed Job Transactions</h3>



                {completedJobs.length === 0 ? (

                  <EmptyState text="No completed-job transactions to display." />

                ) : (

                  <div className="overflow-x-auto">

                    <table className="w-full min-w-[600px] text-left text-sm">

                      <thead>

                        <tr className="border-b border-slate-100 text-slate-500">

                          <th className="pb-3 pr-4 font-medium">Service</th>

                          <th className="pb-3 pr-4 font-medium">Date</th>

                          <th className="pb-3 pr-4 font-medium">Amount</th>

                          <th className="pb-3 font-medium">Payment status</th>

                        </tr>

                      </thead>

                      <tbody>

                        {completedJobs.map((job) => (

                          <tr key={job.id} className="border-b border-slate-50">

                            <td className="py-4 pr-4 font-semibold">

                              {job.serviceName || job.service || "Service"}

                            </td>

                            <td className="py-4 pr-4 text-slate-500">

                              {formatDate(getBookingDate(job))}

                            </td>

                            <td className="py-4 pr-4 font-bold">

                              {currency(getJobAmount(job, profile))}

                            </td>

                            <td className="py-4">

                              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">

                                {job.paymentStatus || "Not recorded"}

                              </span>

                            </td>

                          </tr>

                        ))}

                      </tbody>

                    </table>

                  </div>

                )}

              </div>

            </section>

          )}

        </main>

      </div>

  {commissionJob && (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="commission-title"
    >
      <form
        onSubmit={submitCommissionPayment}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
      >
        <h2 id="commission-title" className="text-xl font-bold text-slate-900">
          Pay 5% admin commission
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Booking amount: {currency(commissionJob.estimatedPrice)}
        </p>
        <p className="mt-1 text-lg font-bold text-indigo-700">
          Commission due: {currency(commissionJob.workerCommissionAmount)}
        </p>

        {commissionJob.commissionStatus === "Submitted" ? (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            {commissionJob.commissionPaymentMethod || "Payment"} submitted
            {commissionJob.commissionPaymentReference
              ? ` · Reference: ${commissionJob.commissionPaymentReference}`
              : ""}. Waiting for admin verification.
            You cannot accept another job until it is verified.
          </div>
        ) : (
          <>
            <p className="mt-4 text-sm text-slate-600">
              {commissionJob.commissionStatus === "Rejected"
                ? "The admin marked the previous transfer as not received. Check the payment details, complete the transfer, and submit its new reference."
                : "Select a payment method, pay the admin using the details shown, then submit your transaction reference."}
            </p>
            <label className="mt-4 block text-sm font-semibold text-slate-700">
              Payment method
              <select
                value={commissionPaymentMethod}
                onChange={(event) => setCommissionPaymentMethod(event.target.value)}
                className={inputClass + " mt-2"}
                disabled={commissionDetailsLoading}
              >
                <option
                  value="UPI"
                  disabled={
                    !commissionPaymentSettings?.upiId ||
                    !commissionPaymentSettings?.upiAccountName
                  }
                >
                  UPI
                </option>
                <option
                  value="Bank Transfer"
                  disabled={
                    !commissionPaymentSettings?.bankName ||
                    !commissionPaymentSettings?.bankAccountName ||
                    !commissionPaymentSettings?.bankAccountNumber ||
                    !commissionPaymentSettings?.bankIfsc
                  }
                >
                  Bank transfer
                </option>
              </select>
            </label>

            {commissionDetailsLoading ? (
              <p className="mt-3 text-sm text-slate-500">Loading admin payment details…</p>
            ) : commissionPaymentMethod === "UPI" &&
              commissionPaymentSettings?.upiId &&
              commissionPaymentSettings?.upiAccountName ? (
              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                <p className="font-semibold text-slate-800">
                  Account name: {commissionPaymentSettings.upiAccountName}
                </p>
                <p className="mt-1 break-all text-slate-600">
                  UPI ID: {commissionPaymentSettings.upiId}
                </p>
              </div>
            ) : commissionPaymentMethod === "Bank Transfer" &&
              commissionPaymentSettings?.bankName &&
              commissionPaymentSettings?.bankAccountName &&
              commissionPaymentSettings?.bankAccountNumber &&
              commissionPaymentSettings?.bankIfsc ? (
              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                <p className="font-semibold text-slate-800">
                  {commissionPaymentSettings.bankName}
                </p>
                <p className="mt-1 text-slate-600">
                  Account name: {commissionPaymentSettings.bankAccountName}
                </p>
                <p className="text-slate-600">
                  Account number: {commissionPaymentSettings.bankAccountNumber}
                </p>
                <p className="text-slate-600">
                  IFSC: {commissionPaymentSettings.bankIfsc}
                </p>
              </div>
            ) : (
              <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                Admin has not configured this payment method yet. Please contact the admin.
              </p>
            )}

            <label className="mt-4 block text-sm font-semibold text-slate-700">
              {commissionPaymentMethod === "UPI"
                ? "UPI transaction ID / reference"
                : "Bank transfer reference / UTR"}
              <input
                value={commissionReference}
                onChange={(event) => setCommissionReference(event.target.value)}
                className={inputClass + " mt-2"}
                placeholder="Enter your payment reference"
                required
              />
            </label>
          </>
        )}

        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-red-700">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setCommissionJob(null)}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700"
          >
            Close
          </button>
          {commissionJob.commissionStatus !== "Submitted" && (
            <button
              type="submit"
              disabled={
                busyId === commissionJob.id ||
                commissionDetailsLoading ||
                (commissionPaymentMethod === "UPI"
                  ? !commissionPaymentSettings?.upiId ||
                    !commissionPaymentSettings?.upiAccountName
                  : !commissionPaymentSettings?.bankName ||
                    !commissionPaymentSettings?.bankAccountName ||
                    !commissionPaymentSettings?.bankAccountNumber ||
                    !commissionPaymentSettings?.bankIfsc)
              }
              className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {busyId === commissionJob.id ? "Submitting…" : "Submit payment"}
            </button>
          )}
        </div>
      </form>
    </div>
  )}

    </div>

  );

}



function Detail({ icon: Icon, label, value }) {

  return (

    <div className="flex items-start gap-3">

      <Icon size={18} className="mt-0.5 shrink-0 text-indigo-600" />

      <div className="min-w-0">

        <p className="text-xs text-slate-500">{label}</p>

        <p className="mt-1 break-words text-sm font-semibold text-slate-900">

          {value}

        </p>

      </div>

    </div>

  );

}



function ActionButton({ children, onClick, disabled, color, icon: Icon }) {

  const colors = {

    green: "bg-emerald-600 hover:bg-emerald-700 text-white",

  blue: "bg-indigo-600 hover:bg-indigo-700 text-white",

    red: "border border-red-200 text-red-700 hover:bg-red-50",

    purple: "bg-violet-600 hover:bg-violet-700 text-white",

  };



  return (

    <button

      type="button"

      disabled={disabled}

      onClick={onClick}

      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${colors[color]}`}

    >

      <Icon size={16} />

      {children}

    </button>

  );

}



function PageHeading({ title, subtitle }) {

  return (

    <div className="mb-6">

      <h2 className="text-2xl font-extrabold">{title}</h2>

      <p className="mt-2 text-sm text-slate-500">{subtitle}</p>

    </div>

  );

}



function EmptyState({ text }) {

  return (

    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">

      <BriefcaseBusiness size={30} className="mx-auto text-slate-400" />

      <p className="mt-3 text-sm text-slate-500">{text}</p>

    </div>

  );

}



function ProfilePage({ profile, onSave }) {

  const [form, setForm] = useState({

    ...initialProfile,

    ...profile,

    skillsText: (profile.skills || []).join(", "),

    locationsText: (profile.workingLocations || []).join(", "),

    serviceCitiesText: (profile.serviceCities || profile.citiesServed || []).join(", "),

    serviceLocalitiesText: (profile.serviceLocalities || profile.localitiesServed || []).join(", "),

  });



  useEffect(() => {

    setForm({

      ...initialProfile,

      ...profile,

      skillsText: (profile.skills || []).join(", "),

      locationsText: (profile.workingLocations || []).join(", "),

    serviceCitiesText: (profile.serviceCities || profile.citiesServed || []).join(", "),

    serviceLocalitiesText: (profile.serviceLocalities || profile.localitiesServed || []).join(", "),

    });

  }, [profile]);



  function updateField(event) {

    const { name, value } = event.target;

    setForm((previous) => ({

      ...previous,

      [name]:

        name === "experience" || name === "price"

          ? Math.max(0, Number(value) || 0)

          : value,

    }));

  }



  function handlePhoto(event) {

    const file = event.target.files?.[0];

    if (!file) return;



    if (!file.type.startsWith("image/")) {

      window.alert("Please select an image.");

      return;

    }



    if (file.size > 2 * 1024 * 1024) {

      window.alert("Please select an image smaller than 2 MB.");

      return;

    }



    const reader = new FileReader();



    reader.onload = () =>

      setForm((previous) => ({

        ...previous,

        photo: String(reader.result || ""),

      }));



    reader.readAsDataURL(file);

  }



  function submit(event) {

    event.preventDefault();



    if (!form.name.trim() || !form.location.trim()) {

      window.alert("Name and primary location are required.");

      return;

    }



    onSave({

      ...form,

      name: form.name.trim(),

      phone: form.phone.trim(),

      description: form.description.trim(),

      location: form.location.trim(),

      skills: form.skillsText

        .split(",")

        .map((skill) => skill.trim())

        .filter(Boolean),

      workingLocations: form.locationsText

        .split(",")

        .map((location) => location.trim())

        .filter(Boolean),

      serviceCities: form.serviceCitiesText
        .split(",")
        .map((city) => city.trim())
        .filter(Boolean),

      serviceLocalities: form.serviceLocalitiesText
        .split(",")
        .map((area) => area.trim())
        .filter(Boolean),

    });

  }



  return (

    <section>

      <PageHeading

        title="Worker Profile Management"

        subtitle="Keep your professional information accurate for customers."

      />



      <form

        onSubmit={submit}

        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"

      >

        <div className="mb-7 flex flex-wrap items-center gap-5">

          {form.photo ? (

            <img

              src={form.photo}

              alt="Worker profile"

              className="h-24 w-24 rounded-2xl object-cover"

            />

          ) : (

            <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-indigo-100 text-2xl font-extrabold text-indigo-700">

              {(form.name || "W")

                .split(" ")

                .map((part) => part[0])

                .join("")

                .slice(0, 2)

                .toUpperCase()}

            </div>

          )}



          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold hover:bg-slate-50">

            <Camera size={18} />

            Change profile photo

            <input

              type="file"

              accept="image/*"

              onChange={handlePhoto}

              className="hidden"

            />

          </label>

        </div>



        <div className="grid gap-5 sm:grid-cols-2">

          <Field label="Full name">

            <input name="name" value={form.name} onChange={updateField} className={inputClass} required />

          </Field>



          <Field label="Phone number">

            <input name="phone" type="tel" value={form.phone} onChange={updateField} className={inputClass} />

          </Field>



          <Field label="Service category">

            <select name="category" value={form.category} onChange={updateField} className={inputClass}>

              {categories.map((item) => <option key={item}>{item}</option>)}

            </select>

          </Field>



          <Field label="Professional title">

            <input name="profession" value={form.profession} onChange={updateField} className={inputClass} placeholder="e.g. Professional electrician" />

          </Field>



          <Field label="Skills (comma-separated)">

            <input name="skillsText" value={form.skillsText} onChange={updateField} className={inputClass} placeholder="Installation, repairs, maintenance" />

          </Field>



          <Field label="Experience in years">

            <input name="experience" type="number" min="0" value={form.experience} onChange={updateField} className={inputClass} />

          </Field>



          <Field label="Primary working location">

            <input name="location" value={form.location} onChange={updateField} className={inputClass} required />

          </Field>



          <Field label="Other working locations (comma-separated)">

            <input name="locationsText" value={form.locationsText} onChange={updateField} className={inputClass} placeholder="Nearby towns or areas" />

          </Field>

          <Field label="Karnataka service cities (comma-separated)">
            <input name="serviceCitiesText" value={form.serviceCitiesText} onChange={updateField} className={inputClass} placeholder="Bengaluru, Mysuru, Udupi" />
          </Field>

          <Field label="Service areas / localities (comma-separated)">
            <input name="serviceLocalitiesText" value={form.serviceLocalitiesText} onChange={updateField} className={inputClass} placeholder="Whitefield, Manipal, Vijayanagar" />
          </Field>



          <Field label="Service charge (₹)">

            <input name="price" type="number" min="0" value={form.price} onChange={updateField} className={inputClass} />

          </Field>



          <Field label="Working hours">

            <input name="workingHours" value={form.workingHours} onChange={updateField} className={inputClass} placeholder="9 AM - 6 PM" />

          </Field>



          <div className="sm:col-span-2">

            <Field label="Professional description">

              <textarea name="description" value={form.description} onChange={updateField} rows={4} className={inputClass} placeholder="Describe your experience and services." />

            </Field>

          </div>

        </div>



        <button type="submit" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-700">

          <Save size={18} />

          Save Profile Details

        </button>

      </form>

    </section>

  );

}



function AvailabilityPage({ profile, onSave }) {

  const [form, setForm] = useState({

    available: Boolean(profile.available),

    workingDays: profile.workingDays || initialProfile.workingDays,

    workingHours: profile.workingHours || "9:00 AM - 6:00 PM",

  });



  useEffect(() => {

    setForm({

      available: Boolean(profile.available),

      workingDays: profile.workingDays || initialProfile.workingDays,

      workingHours: profile.workingHours || "9:00 AM - 6:00 PM",

    });

  }, [profile.available, profile.workingDays, profile.workingHours]);



  const days = [

    "Monday",

    "Tuesday",

    "Wednesday",

    "Thursday",

    "Friday",

    "Saturday",

    "Sunday",

  ];



  function toggleDay(day) {

    setForm((previous) => ({

      ...previous,

      workingDays: previous.workingDays.includes(day)

        ? previous.workingDays.filter((item) => item !== day)

        : [...previous.workingDays, day],

    }));

  }



  function submit(event) {

    event.preventDefault();

    onSave({

      ...profile,

      ...form,

      availableToday: form.available,

    });

  }



  return (

    <section>

      <PageHeading

        title="Job Availability"

        subtitle="Control your availability and regular working schedule."

      />



      <form onSubmit={submit} className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

        <div className="flex items-center justify-between gap-4 rounded-xl bg-slate-50 p-5">

          <div>

            <h3 className="font-bold">Available for Job</h3>

            <p className="mt-1 text-sm text-slate-500">

              Allow customers to find you when you can accept work.

            </p>

          </div>

          <input

            type="checkbox"

            checked={form.available}

            onChange={(event) => setForm((previous) => ({ ...previous, available: event.target.checked }))}

            className="h-5 w-5 accent-emerald-600"

          />

        </div>



        <div className="mt-7">

          <h3 className="mb-4 font-bold">Working Days</h3>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

            {days.map((day) => (

              <label key={day} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3 text-sm">

                <input

                  type="checkbox"

                  checked={form.workingDays.includes(day)}

                  onChange={() => toggleDay(day)}

                  className="h-4 w-4 accent-indigo-600"

                />

                {day}

              </label>

            ))}

          </div>

        </div>



        <div className="mt-7">

          <Field label="Working Hours">

            <input

              value={form.workingHours}

              onChange={(event) => setForm((previous) => ({ ...previous, workingHours: event.target.value }))}

              className={inputClass}

              placeholder="9 AM - 6 PM"

            />

          </Field>

        </div>



        <button type="submit" className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-700">

          Save Availability

        </button>

      </form>

    </section>

  );

}



function Field({ label, children }) {

  return (

    <div>

      <label className="mb-2 block text-sm font-semibold text-slate-700">

        {label}

      </label>

      {children}

    </div>

  );

}
