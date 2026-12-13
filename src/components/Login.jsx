import React, { useState } from "react";

import { Link, useLocation, useNavigate } from "react-router-dom";

import {

  ArrowRight,

  Eye,

  EyeOff,

  ShieldCheck,

  Mail,

  LockKeyhole,

} from "lucide-react";

import { loginUser } from "../lib/auth";

import "animate.css";

const Login = () => {

  const navigate = useNavigate();
  const location = useLocation();
  const [selectedRole, setSelectedRole] = useState("customer");

  const [formData, setFormData] = useState({

    email: "",

    password: "",

    rememberMe: true,

  });

  const [errors, setErrors] = useState({});

  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {

    const { name, value, checked, type } = event.target;

    setFormData((previous) => ({

      ...previous,

      [name]: type === "checkbox" ? checked : value,

    }));

    setErrors((previous) => ({

      ...previous,

      [name]: "",

      general: "",

    }));

  };

  const validateForm = () => {

    const newErrors = {};

    if (!formData.email.trim()) {

      newErrors.email = "Please enter your email address.";

    } else if (

      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())

    ) {

      newErrors.email = "Please enter a valid email address.";

    }

    if (!formData.password) {

      newErrors.password = "Please enter your password.";

    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;

  };

  const handleSubmit = async (event) => {

    event.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    setErrors({});

    try {

      const user = await loginUser(formData.email, formData.password, selectedRole);

      console.log("SeekYourNeed login successful:", {

        id: user.id,

        email: user.email,

        role: user.role,

      });

      navigate(user.role === "worker" ? "/worker-tracking" : (location.state?.from || "/"), {

        replace: true,

        state: location.state?.intent ? location.state : undefined,

      });

    } catch (error) {

      setErrors({

        general: error.message || "Unable to log in. Please try again.",

      });

    } finally {

      setLoading(false);

    }

  };

  const inputClasses = (field) =>

    `w-full rounded-xl border bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 ${

      errors[field] ? "border-red-500" : "border-slate-200"

    }`;

  return (

    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">

      {/* Background decorations */}

      <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-blue-200/30 blur-3xl" />

      <div className="pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-indigo-200/30 blur-3xl" />

      <div className="relative grid w-full max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">

        {/* Branding content */}

        <div className="animate__animated animate__fadeInLeft">

          <Link

            to="/"

            className="text-2xl font-extrabold tracking-tight text-blue-700"

          >

            SeekYourNeed

          </Link>

          <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-medium text-blue-700 shadow-sm">

            <ShieldCheck size={17} />

            Trusted local service connections

          </div>

          <h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">

            Welcome back to{" "}

            <span className="text-blue-600">SeekYourNeed.</span>

          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">

            Find trusted professionals near you or connect with customers

            who need your skills. Log in to continue.

          </p>

          <div className="mt-8 space-y-5">

            <div className="flex items-start gap-4">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">

                <ShieldCheck size={22} />

              </div>

              <div>

                <h3 className="font-semibold text-slate-900">

                  Simple and convenient

                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">

                  Access your account with your registered email and password.

                </p>

              </div>

            </div>

          </div>

        </div>

        {/* Login form */}

        <div className="animate__animated animate__fadeInUp rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-9">

          <div className="mb-7">

            <h2 className="text-2xl font-bold tracking-tight text-slate-900">

              Log in to your account

            </h2>

            <p className="mt-2 text-sm text-slate-500">

              Enter your registered credentials below.
            </p>
          </div>

          {/* Choose account type */}
          <div className="mb-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => { setSelectedRole("customer"); setErrors({}); }}
              aria-pressed={selectedRole === "customer"}
              className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                selectedRole === "customer"
                  ? "border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-500/10"
                  : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
              }`}
            >
              Customer Login
            </button>
            <button
              type="button"
              onClick={() => { setSelectedRole("worker"); setErrors({}); }}
              aria-pressed={selectedRole === "worker"}
              className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                selectedRole === "worker"
                  ? "border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-500/10"
                  : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
              }`}
            >
              Worker Login
            </button>
          </div>

          {errors.general && (

            <div

              role="alert"

              className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"

            >

              {errors.general}

            </div>

          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">

            {/* Email */}

            <div>

              <label

                htmlFor="email"

                className="mb-2 block text-sm font-semibold text-slate-700"

              >

                Email address

              </label>

              <div className="relative">

                <Mail

                  size={18}

                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"

                  aria-hidden="true"

                />

                <input

                  id="email"

                  name="email"

                  type="email"

                  autoComplete="email"

                  placeholder="you\@example.com"

                  value={formData.email}

                  onChange={handleChange}

                  aria-invalid={Boolean(errors.email)}

                  className={inputClasses("email")}

                />

              </div>

              {errors.email && (

                <p className="mt-1.5 text-xs text-red-600">

                  {errors.email}

                </p>

              )}

            </div>

            {/* Password */}

            <div>

              <label

                htmlFor="password"

                className="mb-2 block text-sm font-semibold text-slate-700"

              >

                Password

              </label>

              <div className="relative">

                <LockKeyhole

                  size={18}

                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"

                  aria-hidden="true"

                />

                <input

                  id="password"

                  name="password"

                  type={showPassword ? "text" : "password"}

                  autoComplete="current-password"

                  placeholder="Enter your password"

                  value={formData.password}

                  onChange={handleChange}

                  aria-invalid={Boolean(errors.password)}

                  className={inputClasses("password")}

                />

                <button

                  type="button"

                  onClick={() => setShowPassword((previous) => !previous)}

                  aria-label={showPassword ? "Hide password" : "Show password"}

                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:text-blue-600"

                >

                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}

                </button>

              </div>

              {errors.password && (

                <p className="mt-1.5 text-xs text-red-600">

                  {errors.password}

                </p>

              )}

            </div>

            {/* Remember me */}

            <label className="flex items-center gap-2 text-sm text-slate-600">

              <input

                type="checkbox"

                name="rememberMe"

                checked={formData.rememberMe}

                onChange={handleChange}

                className="h-4 w-4 rounded border-slate-300 accent-blue-600"

              />

              Remember me

            </label>

            {/* Login button */}

            <button

              type="submit"

              disabled={loading}

              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"

            >

              {loading ? "Logging in..." : "Login"}

              {!loading && (

                <ArrowRight

                  size={18}

                  className="transition-transform group-hover:translate-x-1"

                />

              )}

            </button>

            <p className="text-center text-sm text-slate-500">

              Don't have an account?{" "}

              <Link

                to="/register"

                className="font-semibold text-blue-600 hover:text-blue-700"

              >

                Create Account

              </Link>

            </p>

          </form>

          <div className="mt-6 flex items-center justify-center gap-2 border-t border-slate-100 pt-5 text-xs text-slate-400">

            <ShieldCheck size={15} />

            Welcome back to SeekYourNeed.

          </div>

        </div>

      </div>

    </section>

  );

};

export default Login;
  