
import { useState } from "react";
import {
  NavLink,
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  UserRound,
  CreditCard,
  IndianRupee,
  Flag,
  ShieldCheck,
  Menu,
  X,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { getCurrentUser, logoutUser } from "../../lib/auth";

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const user = getCurrentUser();

  const isAdmin = String(user?.role || "").toLowerCase() === "admin";

  const links = [
    {
      label: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: "Worker applications",
      path: "/admin/users",
      icon: Users,
      end: false,
    },
    {
      label: "Bookings & payments",
      path: "/admin/bookings",
      icon: CreditCard,
      end: false,
    },
    {
      label: "Commission analysis",
      path: "/admin/commissions",
      icon: IndianRupee,
      end: false,
    },
    {
      label: "Customers",
      path: "/admin/customers",
      icon: UserRound,
      end: false,
    },
    {
      label: "Service reports",
      path: "/admin/reports",
      icon: Flag,
      end: false,
    },
  ];

  async function handleLogout() {
    await logoutUser();
    navigate("/admin/login", { replace: true });
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  const pageTitle = location.pathname.startsWith("/admin/users")
    ? "Worker applications"
    : location.pathname.startsWith("/admin/bookings")
      ? "Bookings & payments"
      : location.pathname.startsWith("/admin/commissions")
        ? "Commission analysis"
      : location.pathname.startsWith("/admin/customers")
        ? "Customers"
        : location.pathname.startsWith("/admin/reports")
          ? "Service reports"
        : "Dashboard";

  const sidebar = (
    <div className="flex h-full flex-col bg-slate-950 text-white">
      <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
        <div>
          <p className="text-lg font-extrabold tracking-tight">
            SeekYourNeed
          </p>
          <p className="mt-0.5 text-xs text-slate-400">ADMIN PORTAL</p>
        </div>
        <button
          className="rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
        >
          <X size={20} />
        </button>
      </div>

      <div className="px-4 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Workspace
        </p>

        <nav className="space-y-2">
          {links.map(({ label, path, icon: Icon, end }) => (
            <NavLink
              key={path}
              to={path}
              end={end}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-950/30"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              <span>{label}</span>
              <ChevronRight size={15} className="ml-auto opacity-60" />
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500 font-bold">
            {(user?.name || user?.email || "A").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {user?.name || user?.fullName || "Administrator"}
            </p>
            <p className="truncate text-xs text-slate-400">
              {user?.email || "Admin account"}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-300 hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 lg:block">
        {sidebar}
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            className="absolute inset-0 bg-slate-950/60"
            onClick={() => setMenuOpen(false)}
            aria-label="Close sidebar"
          />
          <aside className="relative h-full w-72 max-w-[85vw]">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1 lg:ml-64">
        <header className="sticky top-0 z-40 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={21} />
            </button>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                {pageTitle}
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Manage workers, bookings, payments, and customers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user?.name || user?.fullName || "Administrator"}
              </p>
              <p className="text-xs text-slate-500">Administrator</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
              <ShieldCheck size={21} />
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
