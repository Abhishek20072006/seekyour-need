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
  FileUp,
  CheckCircle2,
} from "lucide-react";

import {
  createAccount,
  getWorkerLicenseFileError,
  loginUser,
  resendSignupOtp,
  uploadWorkerLicense,
  verifySignupOtp,
} from "../lib/auth";
import { isSupabaseConfigured } from "../lib/supabase";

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
  const [licenseFile, setLicenseFile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [awaitingOtp, setAwaitingOtp] = useState(false);
  const [awaitingLicenseUpload, setAwaitingLicenseUpload] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [notice, setNotice] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value,
    }));
  }

  function handleLicenseChange(event) {
    setLicenseFile(event.target.files?.[0] || null);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!isSupabaseConfigured) {
      setError("Configure Supabase before registering a worker so the license can be uploaded securely.");
      return;
    }

    const licenseError = getWorkerLicenseFileError(licenseFile);
    if (licenseError) {
      setError(licenseError);
      return;
    }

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

    if (!/^\d{10}$/.test(form.phone.trim())) {
      setError("Phone number must contain exactly 10 digits.");
      return;
    }

    if (
      form.password.length < 6 ||
      !/[a-z]/.test(form.password) ||
      !/[A-Z]/.test(form.password) ||
      !/[^A-Za-z0-9]/.test(form.password)
    ) {
      setError(
        "Password must have at least 6 characters, one uppercase letter, one lowercase letter, and one special character."
      );
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    let canRetryLicenseUpload = false;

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
      canRetryLicenseUpload = true;
      await uploadWorkerLicense(licenseFile);

      navigate("/worker-tracking", { replace: true });
    } catch (err) {
      if (canRetryLicenseUpload) {
        setAwaitingLicenseUpload(true);
        setError(
          `Your account was created, but the license upload did not finish. ${err?.message || "Please retry the upload."}`
        );
      } else {
        setError(err?.message || "Unable to create your worker application.");
      }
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
    } catch (err) {
      setError(err?.message || "Unable to verify your email.");
      setOtpLoading(false);
      return;
    }

    try {
      await uploadWorkerLicense(licenseFile);
      navigate("/worker-tracking", { replace: true });
    } catch (err) {
      setAwaitingOtp(false);
      setAwaitingLicenseUpload(true);
      setError(
        `Your email is verified, but the license upload did not finish. ${err?.message || "Please retry the upload."}`
      );
    } finally {
      setOtpLoading(false);
    }
  }

  async function handleRetryLicenseUpload() {
    setError("");
    setLoading(true);

    try {
      const licenseError = getWorkerLicenseFileError(licenseFile);
      if (licenseError) throw new Error(licenseError);
      await uploadWorkerLicense(licenseFile);
      navigate("/worker-tracking", { replace: true });
    } catch (err) {
      setError(err?.message || "Unable to upload your license.");
    } finally {
      setLoading(false);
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

          <form onSubmit={handleSubmit} hidden={awaitingOtp || awaitingLicenseUpload} className="mt-7 space-y-5">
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
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    minLength={10}
                    maxLength={10}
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

            <div>
              <label
                htmlFor="worker-license"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Verified labour license *
              </label>
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
                <label
                  htmlFor="worker-license"
                  className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-indigo-700"
                >
                  <FileUp size={19} />
                  Choose license document
                </label>
                <input
                  id="worker-license"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  onChange={handleLicenseChange}
                  className="sr-only"
                />
                <p className="mt-2 text-xs text-slate-500">
                  PDF, JPG, or PNG · maximum 10 MB. Only admins can view this document.
                </p>
                {licenseFile && (
                  <p className="mt-2 break-all text-sm text-slate-700">
                    Selected: {licenseFile.name}
                  </p>
                )}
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
                    title="At least 6 characters with one uppercase letter, one lowercase letter, and one special character"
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

          {awaitingLicenseUpload && (
            <div className="mt-7 space-y-5 rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <div>
                <h3 className="font-bold text-slate-900">
                  Finish uploading your license
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Your account is ready. Upload the required document to finish your worker application.
                </p>
              </div>
              <label
                htmlFor="worker-license-retry"
                className="block text-sm font-semibold text-slate-700"
              >
                Labour license (PDF, JPG, or PNG; max 10 MB)
              </label>
              <input
                id="worker-license-retry"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                onChange={handleLicenseChange}
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
              />
              {licenseFile && (
                <p className="break-all text-sm text-slate-600">
                  Selected: {licenseFile.name}
                </p>
              )}
              <button
                type="button"
                onClick={handleRetryLicenseUpload}
                disabled={loading}
                className="w-full rounded-xl bg-indigo-600 px-5 py-3.5 font-bold text-white transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60"
              >
                {loading ? "Uploading license..." : "Upload license and continue"}
              </button>
            </div>
          )}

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