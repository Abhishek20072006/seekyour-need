
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Mail,
  LockKeyhole,
  ArrowRight,
  ShieldCheck,
  Clock3,
  CircleX,
} from "lucide-react";
import {
  loginUser,
  getWorkerProfile,
} from "../lib/auth";

export default function WorkerLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await loginUser(
        email.trim().toLowerCase(),
        password,
        "worker"
      );

      const profile = getWorkerProfile(user.id);

      const status =
        profile?.verificationStatus ||
        (profile?.verified === true ? "approved" : "pending");

      if (status === "pending") {
        setError(
          "Your worker application is awaiting admin approval. Please try again after verification."
        );
        return;
      }

      if (status === "rejected") {
        setError(
          "Your worker application was rejected. Please contact the administrator for more information."
        );
        return;
      }

      if (status !== "approved" || profile?.verified !== true) {
        setError(
          "Your account has not been verified yet. Please contact the administrator."
        );
        return;
      }

      navigate("/worker-tracking", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const isPending = error.toLowerCase().includes("awaiting");
  const isRejected = error.toLowerCase().includes("rejected");

  return (
    <main className="min-h-[80vh] bg-slate-50 px-4 py-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl md:grid-cols-2">
        <section className="bg-gradient-to-br from-indigo-700 to-blue-700 p-8 text-white sm:p-12">
          <BriefcaseBusiness size={36} />

          <p className="mt-8 text-sm font-bold uppercase tracking-widest text-indigo-100">
            Worker Portal
          </p>

          <h1 className="mt-3 text-4xl font-extrabold">
            Welcome back, professional.
          </h1>

          <p className="mt-5 leading-7 text-indigo-100">
            Sign in to access your worker account and manage your service
            visits. Worker dashboard access is available after admin approval.
          </p>

          <div className="mt-8 flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 p-4">
            <ShieldCheck size={24} className="shrink-0" />
            <p className="text-sm leading-6 text-indigo-50">
              Verified professionals can connect with customers through
              SeekYourNeed.
            </p>
          </div>
        </section>

        <section className="p-7 sm:p-12">
          <h2 className="text-2xl font-bold text-slate-900">
            Worker Login
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Enter your registered worker credentials.
          </p>

          {error && (
            <div
              role="alert"
              className={`mt-5 flex items-start gap-3 rounded-xl border p-4 text-sm ${
                isPending
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : isRejected
                    ? "border-red-200 bg-red-50 text-red-800"
                    : "border-slate-200 bg-slate-50 text-slate-700"
              }`}
            >
              {isPending ? (
                <Clock3 size={20} className="mt-0.5 shrink-0" />
              ) : isRejected ? (
                <CircleX size={20} className="mt-0.5 shrink-0" />
              ) : (
                <ShieldCheck size={20} className="mt-0.5 shrink-0" />
              )}
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="worker-email"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="worker-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError("");
                  }}
                  placeholder="worker@example.com"
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="worker-password"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="worker-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                  }}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Checking account..." : "Sign in as Worker"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            New worker?{" "}
            <Link
              to="/worker-register"
              className="font-bold text-indigo-600 hover:text-indigo-700"
            >
              Create worker account
            </Link>
          </p>

          <p className="mt-3 text-center text-sm text-slate-500">
            Need a service?{" "}
            <Link
              to="/login"
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              Customer login
            </Link>
          </p>

          <p className="mt-6 text-center text-xs leading-5 text-slate-400">
            Worker accounts require administrator verification before dashboard
            access.
          </p>
        </section>
      </div>
    </main>
  );
}
