import { Navigate, Route, Routes } from "react-router-dom";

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
import { getCurrentUser } from "./lib/auth";

function AccountRedirect() {
  const user = getCurrentUser();
  const isWorker = String(
    user?.role || user?.accountType || user?.userType || ""
  ).toLowerCase() === "worker";

  return <Navigate to={isWorker ? "/worker-tracking" : "/my-requests"} replace />;
}

export default function App() {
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