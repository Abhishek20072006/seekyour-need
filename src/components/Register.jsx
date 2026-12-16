import { useState } from "react";

import { Link, useNavigate, useSearchParams } from "react-router-dom";

import {
  createAccount,
  getWorkerLicenseFileError,
  loginUser,
  resendSignupOtp,
  uploadWorkerLicense,
  verifySignupOtp,
} from "../lib/auth";
import { isSupabaseConfigured } from "../lib/supabase";
import { KARNATAKA_CITIES } from "../lib/serviceAreas";

const WORKER_PROFESSIONS = [
  "Plumbing",
  "Electrical",
  "Cleaning",
  "Painting",
  "Carpentry",
  "Home Repair",
  "IT Support",
  "Gardening",
  "Domestic Work",
  "Personal Work",
  "Other",
];

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedRole, setSelectedRole] = useState(
    searchParams.get("role") === "worker" ? "worker" : "customer"
  );

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    profession: "",
    location: "",
    experience: "0",
    description: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [awaitingOtp, setAwaitingOtp] = useState(false);
  const [awaitingLicenseUpload, setAwaitingLicenseUpload] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [licenseFile, setLicenseFile] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value,
    }));
  }

  function handleLicenseChange(event) {
    setLicenseFile(event.target.files?.[0] || null);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (selectedRole === "worker") {
      if (!isSupabaseConfigured) {
        setError("Configure Supabase before worker registration so the license can be uploaded securely.");
        return;
      }

      const licenseError = getWorkerLicenseFileError(licenseFile);
      if (licenseError) {
        setError(licenseError);
        return;
      }

      if (!WORKER_PROFESSIONS.includes(form.profession)) {
        setError("Select a profession from the list.");
        return;
      }

      if (!KARNATAKA_CITIES.includes(form.location)) {
        setError("Select a service location from the list.");
        return;
      }
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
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

    if (
      !/^\d{10}$/.test(form.phone.trim())
    ) {
      setError("Phone number must contain exactly 10 digits.");
      return;
    }

    setLoading(true);
    let canRetryLicenseUpload = false;

    try {
      const result = await createAccount({
        name: form.name,
        email: form.email,
        phone: form.phone.trim(),
        password: form.password,
        role: selectedRole,
        ...(selectedRole === "worker"
          ? {
              profession: form.profession.trim(),
              category: form.profession.trim(),
              location: form.location.trim(),
              experience: Number(form.experience || 0),
              description: form.description.trim(),
              available: true,
            }
          : {}),
      });

      if (result === false) {
        setError("An account with this email may already exist.");
        return;
      }

      if (result.requiresEmailConfirmation) {
        setPendingEmail(form.email.trim().toLowerCase());
        setOtp("");
        setNotice("");
        setAwaitingOtp(true);
        return;
      }

      if (result.role === "worker") {
        await loginUser(form.email, form.password, "worker");
        canRetryLicenseUpload = true;
        await uploadWorkerLicense(licenseFile);
        navigate("/worker-tracking", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      if (canRetryLicenseUpload) {
        setAwaitingLicenseUpload(true);
        setError(
          `Your account was created, but the license upload did not finish. ${err.message || "Please retry the upload."}`
        );
      } else {
        setError(err.message || "Registration failed. Please try again.");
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
      const user = await verifySignupOtp(pendingEmail, otp);
      if (user.role === "worker") {
        try {
          await uploadWorkerLicense(licenseFile);
        } catch (uploadError) {
          setAwaitingOtp(false);
          setAwaitingLicenseUpload(true);
          setError(
            `Your email is verified, but the license upload did not finish. ${uploadError.message || "Please retry the upload."}`
          );
          return;
        }
        navigate("/worker-tracking", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      setError(err.message || "Unable to verify your email.");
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
      setError(err.message || "Unable to upload your license.");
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
      setError(err.message || "Unable to resend the verification code.");
    } finally {
      setResendLoading(false);
    }
  }

  return (

    <main className="register-page">

      <style>{`

        \* { box-sizing: border-box; }

        .register-page {

          min-height: 100vh;

          display: grid;

          grid-template-columns: 1fr 1fr;

          gap: 65px;

          align-items: center;

          padding: 45px 9%;

          background:

            radial-gradient(circle at 5% 30%, #e5efff 0, transparent 25%),

            radial-gradient(circle at 95% 85%, #e9edff 0, transparent 25%),

            #f7f9fc;

          font-family: Inter, Arial, sans-serif;

          color: #11182c;

        }

        .register-left {

          max-width: 650px;

          animation: registerFade 0.7s ease;

        }

        .register-brand {

          display: flex;

          align-items: center;

          flex-wrap: wrap;

          gap: 12px;

          margin-bottom: 45px;

        }

        .register-logo {

          color: #1749f5;

          font-size: 29px;

          font-weight: 900;

          letter-spacing: -1px;

        }

        .register-trust {

          display: inline-flex;

          align-items: center;

          gap: 8px;

          padding: 12px 18px;

          border: 1px solid #dbe5ff;

          border-radius: 30px;

          background: white;

          color: #1749f5;

          font-size: 14px;

          font-weight: 600;

          box-shadow: 0 2px 5px #00000008;

        }

        .register-left h1 {

          margin: 0 0 28px;

          font-size: clamp(38px, 4.2vw, 68px);

          line-height: 1.16;

          font-weight: 850;

          letter-spacing: -2.5px;

        }

        .register-highlight { color: #2160ff; }

        .register-description {

          max-width: 650px;

          color: #50617c;

          font-size: 19px;

          line-height: 1.9;

          margin-bottom: 36px;

        }

        .register-feature {

          display: flex;

          align-items: center;

          gap: 19px;

          margin-top: 28px;

        }

        .register-feature-icon {

          width: 56px;

          height: 56px;

          flex-shrink: 0;

          display: grid;

          place-items: center;

          border-radius: 16px;

          background: #dfebff;

          color: #1749f5;

          font-size: 25px;

        }

        .register-feature strong {

          display: block;

          font-size: 17px;

          margin-bottom: 7px;

        }

        .register-feature p {

          color: #71809a;

          line-height: 1.6;

          margin: 0;

          font-size: 14px;

        }

        .register-card {

          width: 100%;

          max-width: 680px;

          justify-self: center;

          padding: 44px;

          border: 1px solid #dfe6f1;

          border-radius: 30px;

          background: #fff;

          box-shadow: 0 18px 45px #253b6510;

          animation: registerFade 0.8s ease;

        }

        .register-card h2 {

          margin: 0 0 12px;

          font-size: 29px;

          letter-spacing: -0.7px;

        }

        .register-subtitle {

          color: #73829d;

          font-size: 15px;

          margin: 0 0 30px;

          line-height: 1.6;

        }

        .register-field { margin-bottom: 20px; }

        .register-field label {

          display: block;

          color: #34435e;

          font-size: 14px;

          font-weight: 600;

          margin-bottom: 10px;

        }

        .register-input-wrap {

          display: flex;

          align-items: center;

          gap: 12px;

          min-height: 55px;

          border: 1px solid #dce5f2;

          border-radius: 15px;

          padding: 0 16px;

          transition: border-color 0.2s, box-shadow 0.2s;

        }

        .register-input-wrap:focus-within {

          border-color: #2160ff;

          box-shadow: 0 0 0 4px #2160ff12;

        }

        .register-input-wrap input {

          width: 100%;

          min-width: 0;

          border: none;

          outline: none;

          background: transparent;

          color: #17213a;

          font-size: 14px;

          padding: 16px 0;

        }

        .register-input-wrap input::placeholder {

          color: #9aa9c1;

        }

        .register-input-icon {

          color: #8da0bd;

          font-size: 19px;

        }

        .register-eye {

          border: none;

          background: transparent;

          color: #637895;

          cursor: pointer;

          font-size: 17px;

          padding: 5px;

        }

        .register-error {

          background: #fff0f0;

          color: #c62828;

          border-radius: 10px;

          padding: 12px;

          margin-bottom: 18px;

          font-size: 14px;

        }

        .register-submit {

          width: 100%;

          border: none;

          border-radius: 15px;

          padding: 17px;

          margin-top: 5px;

          background: #2160ff;

          color: white;

          font-size: 16px;

          font-weight: 700;

          cursor: pointer;

          box-shadow: 0 10px 20px #2160ff30;

          transition: transform 0.2s, background 0.2s;

        }

        .register-submit:hover {

          background: #124ce0;

          transform: translateY(-2px);

        }

        .register-submit:disabled {

          opacity: 0.65;

          cursor: not-allowed;

          transform: none;

        }

        .register-login {

          margin: 25px 0 0;

          text-align: center;

          color: #71809a;

          font-size: 14px;

        }

        .register-login a {

          color: #2160ff;

          font-weight: 700;

          text-decoration: none;

        }

        .register-login a:hover { text-decoration: underline; }

        .register-footer {

          display: flex;

          justify-content: center;

          align-items: center;

          gap: 9px;

          border-top: 1px solid #edf0f5;

          margin-top: 30px;

          padding-top: 25px;

          color: #91a0ba;

          font-size: 13px;

        }

        @keyframes registerFade {

          from { opacity: 0; transform: translateY(12px); }

          to { opacity: 1; transform: translateY(0); }

        }

        @media (max-width: 1000px) {

          .register-page {

            grid-template-columns: 1fr;

            gap: 35px;

            padding: 35px 6%;

          }

          .register-left {

            max-width: 680px;

            margin: 0 auto;

          }

          .register-brand { margin-bottom: 25px; }

          .register-left h1 {

            font-size: clamp(38px, 7vw, 58px);

          }

          .register-description { font-size: 16px; }

          .register-feature { display: none; }

          .register-card { max-width: 680px; }

        }

        @media (max-width: 520px) {

          .register-page { padding: 25px 16px; gap: 25px; }

          .register-logo { font-size: 25px; }

          .register-trust { font-size: 12px; padding: 9px 12px; }

          .register-left h1 { letter-spacing: -1.5px; }

          .register-card { padding: 26px 20px; border-radius: 22px; }

          .register-card h2 { font-size: 25px; }

        }

      `}</style>

      <section className="register-left">

        <div className="register-brand">

          <span className="register-logo">SeekYourNeed</span>

          <span className="register-trust">

            <span>♢</span> Trusted local service connections

          </span>

        </div>

        <h1>

          Join SeekYourNeed

          <br />

          <span className="register-highlight">Today.</span>

        </h1>

        <p className="register-description">

          Find trusted professionals near you or connect with customers who

          need your skills. Create your account and get started today.

        </p>

        <div className="register-feature">

          <div className="register-feature-icon">♧</div>

          <div>

            <strong>Simple and convenient</strong>

            <p>Create your account in just a few steps.</p>

          </div>

        </div>

        <div className="register-feature">

          <div className="register-feature-icon">✓</div>

          <div>

            <strong>Connect with local professionals</strong>

            <p>Discover services and build trusted connections.</p>

          </div>

        </div>

      </section>

      <section className="register-card">

        <h2>{awaitingOtp ? "Verify your email" : "Create your account"}</h2>

        <p className="register-subtitle">
          {awaitingOtp
            ? `Enter the 6-digit code sent to ${pendingEmail}.`
            : "Enter your details below to join SeekYourNeed."}
        </p>

        {/* Choose account type */}
        <div hidden={awaitingOtp || awaitingLicenseUpload} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "24px" }}>
          <button
            type="button"
            onClick={() => setSelectedRole("customer")}
            aria-pressed={selectedRole === "customer"}
            style={{
              padding: "13px 8px",
              borderRadius: "12px",
              border: selectedRole === "customer" ? "1px solid #2160ff" : "1px solid #dce5f2",
              background: selectedRole === "customer" ? "#eff5ff" : "#fff",
              color: selectedRole === "customer" ? "#1749f5" : "#50617c",
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            Customer Registration
          </button>
          <button
            type="button"
            onClick={() => setSelectedRole("worker")}
            aria-pressed={selectedRole === "worker"}
            style={{
              padding: "13px 8px",
              borderRadius: "12px",
              border: selectedRole === "worker" ? "1px solid #2160ff" : "1px solid #dce5f2",
              background: selectedRole === "worker" ? "#eff5ff" : "#fff",
              color: selectedRole === "worker" ? "#1749f5" : "#50617c",
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            Worker Registration
          </button>
        </div>

        <form onSubmit={handleSubmit} hidden={awaitingOtp || awaitingLicenseUpload}>

          <div className="register-field">

            <label htmlFor="register-name">Full name</label>

            <div className="register-input-wrap">

              <span className="register-input-icon">♙</span>

              <input

                id="register-name"

                name="name"

                type="text"

                placeholder="Enter your full name"

                value={form.name}

                onChange={handleChange}

                autoComplete="name"

                required

              />

            </div>

          </div>

          <div className="register-field">

            <label htmlFor="register-email">Email address</label>

            <div className="register-input-wrap">

              <span className="register-input-icon">✉</span>

              <input

                id="register-email"

                name="email"

                type="email"

                placeholder="you\@example.com"

                value={form.email}

                onChange={handleChange}

                autoComplete="email"

                required

              />

            </div>

          </div>

          <div className="register-field">

            <label htmlFor="register-phone">Phone number</label>

            <div className="register-input-wrap">

              <span className="register-input-icon">☎</span>

              <input

                id="register-phone"

                name="phone"

                type="tel"

                placeholder="Enter your phone number"

                value={form.phone}

                onChange={handleChange}

                autoComplete="tel"

                inputMode="numeric"

                minLength={10}

                maxLength={10}

                pattern="[0-9]{10}"

                required

              />

            </div>

          </div>

          {selectedRole === "worker" && (
            <>
              <div className="register-field">
                <label htmlFor="register-profession">Profession *</label>
                <div className="register-input-wrap">
                  <span className="register-input-icon">♧</span>
                  <select
                    id="register-profession"
                    name="profession"
                    value={form.profession}
                    onChange={handleChange}
                    required
                    style={{
                      width: "100%",
                      border: 0,
                      outline: 0,
                      background: "transparent",
                      color: form.profession ? "#17213a" : "#9aa9c1",
                      fontSize: "14px",
                      padding: "16px 0",
                    }}
                  >
                    <option value="" disabled>
                      Select your profession
                    </option>
                    {WORKER_PROFESSIONS.map((profession) => (
                      <option key={profession} value={profession}>
                        {profession}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="register-location">Service location *</label>
                <div className="register-input-wrap">
                  <span className="register-input-icon">⌖</span>
                  <select
                    id="register-location"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    required
                    style={{
                      width: "100%",
                      border: 0,
                      outline: 0,
                      background: "transparent",
                      color: form.location ? "#17213a" : "#9aa9c1",
                      fontSize: "14px",
                      padding: "16px 0",
                    }}
                  >
                    <option value="" disabled>
                      Select your service city
                    </option>
                    {KARNATAKA_CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="register-experience">Experience (years)</label>
                <div className="register-input-wrap">
                  <span className="register-input-icon">◷</span>
                  <input
                    id="register-experience"
                    name="experience"
                    type="number"
                    min="0"
                    max="60"
                    value={form.experience}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="register-description">About your services</label>
                <div className="register-input-wrap">
                  <span className="register-input-icon">▤</span>
                  <textarea
                    id="register-description"
                    name="description"
                    placeholder="Describe your skills and services"
                    value={form.description}
                    onChange={handleChange}
                    maxLength={1000}
                    rows={3}
                    style={{ width: "100%", border: 0, outline: 0, resize: "vertical", padding: "16px 0" }}
                  />
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="register-license">Verified labour license *</label>
                <div className="register-input-wrap">
                  <span className="register-input-icon">⇧</span>
                  <input
                    id="register-license"
                    name="license"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                    onChange={handleLicenseChange}
                    required
                  />
                </div>
                <p style={{ margin: "8px 0 0", color: "#71809a", fontSize: "12px" }}>
                  PDF, JPG, or PNG · maximum 10 MB. Only admins can view this document.
                </p>
                {licenseFile && (
                  <p style={{ margin: "6px 0 0", color: "#50617c", fontSize: "13px" }}>
                    Selected: {licenseFile.name}
                  </p>
                )}
              </div>
            </>
          )}

          <div className="register-field">

            <label htmlFor="register-password">Password</label>

            <div className="register-input-wrap">

              <span className="register-input-icon">♙</span>

              <input

                id="register-password"

                name="password"

                type={showPassword ? "text" : "password"}

                placeholder="Create a password"

                value={form.password}

                onChange={handleChange}

                autoComplete="new-password"

                minLength={6}

                title="At least 6 characters with one uppercase letter, one lowercase letter, and one special character"

                required

              />

              <button

                type="button"

                className="register-eye"

                onClick={() => setShowPassword(!showPassword)}

                aria-label={showPassword ? "Hide password" : "Show password"}

              >

                {showPassword ? "◉" : "◎"}

              </button>

            </div>

          </div>

          <div className="register-field">

            <label htmlFor="register-confirm-password">

              Confirm password

            </label>

            <div className="register-input-wrap">

              <span className="register-input-icon">♙</span>

              <input

                id="register-confirm-password"

                name="confirmPassword"

                type={showPassword ? "text" : "password"}

                placeholder="Enter your password again"

                value={form.confirmPassword}

                onChange={handleChange}

                autoComplete="new-password"

                required

              />

            </div>

          </div>

          {error && <div className="register-error">{error}</div>}

          <button className="register-submit" type="submit" disabled={loading}>

            {loading ? "Creating account..." : "Create Account  →"}

          </button>

        </form>

        {awaitingLicenseUpload && (
          <div className="register-field">
            <h3 style={{ marginBottom: "8px" }}>Finish uploading your license</h3>
            <p className="register-subtitle">
              Your worker account is ready. Upload the required document to finish registration.
            </p>
            {error && <div role="alert" className="register-error">{error}</div>}
            <label htmlFor="register-license-retry">Labour license (PDF, JPG, or PNG; max 10 MB)</label>
            <input
              id="register-license-retry"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              onChange={handleLicenseChange}
            />
            <button
              type="button"
              className="register-submit"
              onClick={handleRetryLicenseUpload}
              disabled={loading}
            >
              {loading ? "Uploading license..." : "Upload license and continue"}
            </button>
          </div>
        )}

        {awaitingOtp && (
          <form onSubmit={handleVerifyOtp}>
            <div className="register-field">
              <label htmlFor="signup-otp">Email verification code</label>
              <div className="register-input-wrap">
                <span className="register-input-icon">✉</span>
                <input
                  id="signup-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={otp}
                  onChange={(event) => setOtp(event.target.value)}
                  placeholder="Enter 6-digit code"
                  required
                />
              </div>
            </div>

            {error && <div role="alert" className="register-error">{error}</div>}
            {notice && <div role="status" className="register-trust">{notice}</div>}

            <button className="register-submit" type="submit" disabled={otpLoading}>
              {otpLoading ? "Verifying..." : "Verify email"}
            </button>
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={resendLoading}
              className="register-login"
            >
              {resendLoading ? "Sending code..." : "Resend code"}
            </button>
          </form>
        )}

        <p className="register-login">

          Already have an account? <Link to="/login">Login</Link>

        </p>

        <div className="register-footer">

          <span>♢</span> Welcome to SeekYourNeed.

        </div>

      </section>

    </main>

  );

}
