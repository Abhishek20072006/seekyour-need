import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import Home from "./components/Home";
import Layout from "./components/Layout";
import Services from "./components/Services";
import FindWorkers from "./components/FindWorkers";
import Login from "./components/Login";
import Register from "./components/Register";
import About from "./components/About";
import GetStarted from "./components/GetStarted";
import MyRequests from "./components/MyRequests";

import WorkerLogin from "./components/WorkerLogin";
import WorkerTracking from "./components/WorkerTracking";

import AdminLogin from "./components/admin/AdminLogin";
import AdminLayout from "./components/admin/AdminLayout";
import AdminDashboard from "./components/admin/AdminDashboard";
import AdminUsers from "./components/admin/AdminUsers";
import AdminBookings from "./components/admin/AdminBookings";
import AdminCommissions from "./components/admin/AdminCommissions";
import AdminCustomers from "./components/admin/AdminCustomers";
import AdminReports from "./components/admin/AdminReports";
import { getCurrentUser, getMaintenanceMode } from "./lib/auth";

function AccountRedirect() {
  const user = getCurrentUser();
  const isWorker = String(
    user?.role || user?.accountType || user?.userType || ""
  ).toLowerCase() === "worker";

  return <Navigate to={isWorker ? "/worker-tracking" : "/my-requests"} replace />;
}

function MaintenancePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-5 text-center text-white">
      <section className="max-w-xl rounded-3xl border border-white/10 bg-white/5 px-6 py-12 shadow-2xl sm:px-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400 text-2xl font-black text-slate-950">
          !
        </div>
        <h1 className="mt-7 text-3xl font-black tracking-tight sm:text-5xl">
          We are under maintenance
        </h1>
        <p className="mt-5 text-base font-semibold leading-7 text-slate-200 sm:text-lg">
          SeekYourNeed is temporarily unavailable while we make improvements.
          Please check back shortly.
        </p>
      </section>
    </main>
  );
}

export default function App() {
  const [maintenanceEnabled, setMaintenanceEnabled] = useState(null);
  const locationState = useLocation();

  useEffect(() => {
    let active = true;

    const loadMaintenanceMode = async () => {
      try {
        const enabled = await getMaintenanceMode();
        if (active) setMaintenanceEnabled(enabled);
      } catch (error) {
        console.error("Unable to load maintenance mode:", error);
        if (active) setMaintenanceEnabled(true);
      }
    };

    loadMaintenanceMode();
    const maintenanceRefresh = window.setInterval(
      loadMaintenanceMode,
      15000
    );
    const refreshWhenVisible = () => {
      if (!document.hidden) loadMaintenanceMode();
    };
    window.addEventListener(
      "seekyourneed-maintenance-change",
      loadMaintenanceMode
    );
    window.addEventListener("storage", loadMaintenanceMode);
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      active = false;
      window.clearInterval(maintenanceRefresh);
      window.removeEventListener(
        "seekyourneed-maintenance-change",
        loadMaintenanceMode
      );
      window.removeEventListener("storage", loadMaintenanceMode);
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, []);

  const location = locationState.pathname;
  const isAdminRoute =
    location === "/admin/login" ||
    location === "/admin-login" ||
    location.startsWith("/admin/");

  const currentUser = getCurrentUser();
  const isAdmin =
    String(currentUser?.role || "").toLowerCase() === "admin";

  if (maintenanceEnabled === null) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="font-semibold text-slate-600">Loading…</p>
      </main>
    );
  }

  if (maintenanceEnabled && !isAdminRoute && !isAdmin) {
    return <MaintenancePage />;
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route element={<Layout />}>
        <Route path="/services" element={<Services />} />
        <Route path="/find-workers" element={<FindWorkers />} />
        <Route path="/workers" element={<FindWorkers />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/about" element={<About />} />
        <Route path="/get-started" element={<GetStarted />} />
        <Route path="/my-requests" element={<MyRequests />} />
        <Route path="/profile" element={<AccountRedirect />} />
      </Route>

      <Route
        path="/worker-register"
        element={<Navigate to="/register?role=worker" replace />}
      />
      <Route path="/worker-login" element={<WorkerLogin />} />
      <Route path="/worker-tracking" element={<WorkerTracking />} />
      <Route path="/worker-dashboard" element={<Navigate to="/worker-tracking" replace />} />

      {/* Both admin login URLs work */}
      <Route path="/admin-login" element={<AdminLogin />} />
      <Route path="/admin/login" element={<AdminLogin />} />

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="commissions" element={<AdminCommissions />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="reports" element={<AdminReports />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}