import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  UserRound,
  Mail,
  LockKeyhole,
  Phone,
  MapPin,
  Clock,
  FileText,
  CheckCircle2,
} from "lucide-react";

import {
  createAccount,
  loginUser,
  resendSignupOtp,
  verifySignupOtp,
} from "../lib/auth";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  profession: "",
  location: "",
  experience: "0",
  description: "",
  password: "",
  confirmPassword: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

export default function WorkerRegister() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [awaitingOtp, setAwaitingOtp] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [notice, setNotice] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.profession.trim() ||
      !form.location.trim()
    ) {
      setError("Please fill in all required profile details.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (
      !/^[0-9+\-\s()]{7,20}$/.test(form.phone.trim()) ||
      !/\d/.test(form.phone)
    ) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const result = await createAccount({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        profession: form.profession.trim(),
        category: form.profession.trim(),
        location: form.location.trim(),
        experience: Number(form.experience || 0),
        description: form.description.trim(),
        password: form.password,
        role: "worker",
        available: true,
      });

      if (result.requiresEmailConfirmation) {
        setPendingEmail(form.email.trim().toLowerCase());
        setOtp("");
        setNotice("");
        setAwaitingOtp(true);
        return;
      }

      // Sign in after successful registration so the worker
      // can see their own verification status.
      await loginUser(form.email, form.password);

      navigate("/worker-tracking", { replace: true });
    } catch (err) {
      setError(
        err?.message || "Unable to create your worker application."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setOtpLoading(true);

    try {
      await verifySignupOtp(pendingEmail, otp);
      navigate("/worker-tracking", { replace: true });
    } catch (err) {
      setError(err?.message || "Unable to verify your email.");
    } finally {
      setOtpLoading(false);
    }
  }

  async function handleResendOtp() {
    setError("");
    setNotice("");
    setResendLoading(true);

    try {
      await resendSignupOtp(pendingEmail);
      setNotice("A new verification code has been sent to your email.");
    } catch (err) {
      setError(err?.message || "Unable to resend the verification code.");
    } finally {
      setResendLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-[0.85fr_1.15fr]">
        <section className="bg-gradient-to-br from-indigo-800 via-indigo-700 to-blue-700 p-7 text-white sm:p-10 lg:p-12">
          <BriefcaseBusiness size={38} />

          <p className="mt-8 text-sm font-bold uppercase tracking-widest text-indigo-200">
            Join SeekYourNeed
          </p>

          <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">
            Turn your skills into opportunities.
          </h1>

          <p className="mt-5 leading-7 text-indigo-100">
            Create your professional profile, submit it for admin
            verification, and connect with customers after approval.
          </p>

          <div className="mt-8 space-y-4">
            {[
              "Create your professional profile",
              "Wait for admin verification",
              "Get listed after approval",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle2 size={19} className="shrink-0" />
                <span className="text-sm font-medium">{item}</span>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-white/20 bg-white/10 p-4">
            <p className="text-sm font-bold">Verification process</p>
            <p className="mt-2 text-sm leading-6 text-indigo-100">
              Your application will initially be marked Pending. An admin
              must approve it before your profile appears in Find Workers.
            </p>
          </div>
        </section>

        <section className="p-6 sm:p-10">
          <h2 className="text-2xl font-extrabold text-slate-900">
            {awaitingOtp ? "Verify your email" : "Worker Registration"}
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {awaitingOtp
              ? `Enter the 6-digit code sent to ${pendingEmail}.`
              : "Enter accurate details so the admin can review your application."}
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}
          {notice && (
            <div
              role="status"
              className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
            >
              {notice}
            </div>
          )}

          <form onSubmit={handleSubmit} hidden={awaitingOtp} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="worker-name"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Full name *
              </label>

              <div className="relative">
                <UserRound
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="worker-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                  placeholder="Enter your full name"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="worker-email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email address *
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="worker-email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                    placeholder="you@example.com"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="worker-phone"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Phone number *
                </label>

                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="worker-phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    required
                    placeholder="Your contact number"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="worker-profession"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Profession *
                </label>

                <div className="relative">
                  <BriefcaseBusiness
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="worker-profession"
                    name="profession"
                    value={form.profession}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Electrician"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="worker-location"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Service location *
                </label>

                <div className="relative">
                  <MapPin
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="worker-location"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Davangere"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="worker-experience"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Experience (years)
              </label>

              <div className="relative">
                <Clock
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="worker-experience"
                  name="experience"
                  type="number"
                  min="0"
                  max="60"
                  value={form.experience}
                  onChange={handleChange}
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="worker-description"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                About your services
              </label>

              <div className="relative">
                <FileText
                  size={18}
                  className="absolute left-3 top-3 text-slate-400"
                />

                <textarea
                  id="worker-description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  maxLength={1000}
                  placeholder="Describe your skills and the services you provide"
                  className={`${inputClass} resize-y pl-10`}
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="worker-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password *
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="worker-password"
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    minLength={6}
                    autoComplete="new-password"
                    required
                    placeholder="At least 6 characters"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="worker-confirm-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Confirm password *
                </label>

                <input
                  id="worker-confirm-password"
                  name="confirmPassword"
                  type="password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  minLength={6}
                  autoComplete="new-password"
                  required
                  placeholder="Re-enter password"
                  className={inputClass}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 px-5 py-3.5 font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Submitting application..." : "Register & Submit for Verification"}
            </button>

            <p className="text-center text-sm text-slate-500">
              Already registered?{" "}
              <Link
                to="/worker-login"
                className="font-bold text-indigo-600 hover:text-indigo-700"
              >
                Worker login
              </Link>
            </p>
          </form>

          {awaitingOtp && (
            <form onSubmit={handleVerifyOtp} className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="worker-signup-otp"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email verification code
                </label>
                <input
                  id="worker-signup-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={otp}
                  onChange={(event) => setOtp(event.target.value)}
                  required
                  placeholder="Enter 6-digit code"
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                disabled={otpLoading}
                className="w-full rounded-xl bg-indigo-600 px-5 py-3.5 font-bold text-white transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60"
              >
                {otpLoading ? "Verifying..." : "Verify email"}
              </button>
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendLoading}
                className="w-full text-sm font-semibold text-indigo-600 hover:text-indigo-700 disabled:opacity-60"
              >
                {resendLoading ? "Sending code..." : "Resend code"}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}