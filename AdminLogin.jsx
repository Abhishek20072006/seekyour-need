
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Fingerprint,
  MonitorCheck,
  Clock3,
  KeyRound,
  LoaderCircle,
} from "lucide-react";
import { loginUser } from "../../lib/auth";

const REMEMBER_KEY = "seekyourneed_admin_remembered_email";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem(REMEMBER_KEY) || "";
    } catch {
      return "";
    }
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(() => {
    try {
      return Boolean(localStorage.getItem(REMEMBER_KEY));
    } catch {
      return false;
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    document.title = "Admin Portal | SeekYourNeed";
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError("Please enter your admin email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      await loginUser(normalizedEmail, password, "admin");

      if (rememberEmail) {
        localStorage.setItem(REMEMBER_KEY, normalizedEmail);
      } else {
        localStorage.removeItem(REMEMBER_KEY);
      }

      setSuccess("Authentication successful. Opening your dashboard...");

      window.setTimeout(() => {
        navigate("/admin", { replace: true });
      }, 450);
    } catch (err) {
      setAttempts((previous) => previous + 1);
      console.error("Admin login error:", err);
      setError(err.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      {/* LEFT BRAND PANEL */}
      <section className="relative hidden min-h-screen overflow-hidden bg-[#0b1630] px-10 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="absolute -left-40 top-40 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500 shadow-lg shadow-blue-900/40">
              <ShieldCheck size={27} />
            </span>
            <span>
              <span className="block text-xl font-bold tracking-tight">
                SeekYourNeed
              </span>
              <span className="text-xs text-slate-400">
                Administration console
              </span>
            </span>
          </Link>

          <div className="mt-24 max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-blue-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              ADMINISTRATOR ACCESS
            </div>

            <h1 className="mt-7 text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
              Manage your platform.
              <span className="mt-2 block text-blue-400">
                Make every connection count.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-slate-300">
              Your central workspace for managing worker verification,
              reviewing registrations, and maintaining the quality of
              the SeekYourNeed community.
            </p>
          </div>

          <div className="mt-12 grid max-w-xl grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300">
                <Fingerprint size={22} />
              </div>
              <h3 className="mt-4 font-semibold">Admin access</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                A dedicated sign-in for your administration portal.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
                <MonitorCheck size={22} />
              </div>
              <h3 className="mt-4 font-semibold">Platform control</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Access your worker verification dashboard after sign-in.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} SeekYourNeed</span>
          <span className="flex items-center gap-2">
            <LockKeyhole size={14} />
            Restricted access
          </span>
        </div>
      </section>

      {/* RIGHT LOGIN PANEL */}
      <section className="flex min-h-screen flex-col bg-slate-100">
        <div className="flex items-center justify-between px-5 py-5 sm:px-10 lg:justify-end">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-700 lg:hidden"
          >
            <ShieldCheck size={22} className="text-blue-600" />
            SeekYourNeed
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-white hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back to website
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-12 pt-4 sm:px-10">
          <div className="w-full max-w-md">
            <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <LockKeyhole size={27} />
            </div>

            <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-700">
              Secure administration
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Welcome back
            </h2>

            <p className="mt-3 leading-7 text-slate-500">
              Sign in with your administrator credentials to continue
              to your dashboard.
            </p>

            <div className="mt-7 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
              <ShieldCheck
                size={20}
                className="mt-0.5 shrink-0 text-blue-700"
              />
              <div>
                <p className="text-sm font-semibold text-blue-950">
                  Administrator-only portal
                </p>
                <p className="mt-1 text-xs leading-5 text-blue-800">
                  This page is reserved for the configured administrator.
                  Worker and customer accounts cannot use this sign-in.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Administrator email
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError("");
                    }}
                    placeholder="Enter administrator email"
                    required
                    disabled={loading}
                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    htmlFor="admin-password"
                    className="text-sm font-semibold text-slate-700"
                  >
                    Password
                  </label>
                  <span className="text-xs text-slate-400">
                    Protected sign-in
                  </span>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError("");
                    }}
                    placeholder="Enter your password"
                    required
                    disabled={loading}
                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={rememberEmail}
                  onChange={(event) =>
                    setRememberEmail(event.target.checked)
                  }
                  disabled={loading}
                  className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                />
                <span className="text-sm text-slate-600">
                  Remember my email on this device
                </span>
              </label>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                  <AlertCircle size={19} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold">Sign-in unsuccessful</p>
                    <p className="mt-1">{error}</p>
                    {attempts > 0 && (
                      <p className="mt-2 text-xs text-red-600">
                        Failed attempts in this page session: {attempts}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
                >
                  <CheckCircle2 size={19} />
                  {success}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Verifying credentials...
                  </>
                ) : (
                  <>
                    Sign in to Admin Portal
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 flex items-start gap-3 border-t border-slate-200 pt-6">
              <KeyRound size={18} className="mt-0.5 shrink-0 text-slate-400" />
              <p className="text-xs leading-6 text-slate-500">
                Access is limited to the configured administrator account.
                If you cannot sign in, check your credentials and
                authentication configuration.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={14} />
                Admin access
              </span>
              <span className="flex items-center gap-1.5">
                <Clock3 size={14} />
                Session-based sign-in
              </span>
            </div>
          </div>
        </div>

        <div className="px-5 pb-5 text-center text-xs text-slate-400 sm:px-10">
          Need the main website?{" "}
          <Link to="/" className="font-semibold text-blue-700 hover:underline">
            Return to SeekYourNeed
          </Link>
        </div>
      </section>
    </main>
  );
}
