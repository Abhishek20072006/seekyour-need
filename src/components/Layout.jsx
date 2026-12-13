
import React, { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Menu, X, UserRound, LogOut } from "lucide-react";
import { getCurrentUser, logoutUser } from "../lib/auth";

export default function Layout() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const [menuOpen, setMenuOpen] = useState(false);

  const isLoggedIn = Boolean(currentUser);

  const userRole = String(
    currentUser?.role ||
    currentUser?.accountType ||
    currentUser?.userType ||
    ""
  ).toLowerCase();

  const isWorker = userRole === "worker";

  const userName =
    currentUser?.fullName ||
    currentUser?.name ||
    currentUser?.email ||
    "My Account";

  useEffect(() => {
    const syncUser = () => {
      setCurrentUser(getCurrentUser());
    };

    window.addEventListener("seekyourneed-auth-change", syncUser);
    window.addEventListener("storage", syncUser);
    window.addEventListener("focus", syncUser);

    // Also refresh after navigating back from login.
    syncUser();

    return () => {
      window.removeEventListener("seekyourneed-auth-change", syncUser);
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("focus", syncUser);
    };
  }, []);

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setMenuOpen(false);
    navigate("/", { replace: true });
  };

  const navItems = [
    { label: "Home", path: "/" },
    { label: "Find Workers", path: "/workers" },
    { label: "Services", path: "/services" },
    { label: "About Us", path: "/about" },
  ];

  const visibleNavItems = navItems.filter(
    (item) => !(isWorker && item.label === "Find Workers")
  );

  const navLinkClass = ({ isActive }) =>
    `whitespace-nowrap text-sm font-medium transition ${
      isActive
        ? "text-blue-700"
        : "text-slate-600 hover:text-blue-700"
    }`;

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="shrink-0 text-xl font-extrabold tracking-tight text-blue-700 sm:text-2xl"
          >
            SeekYourNeed
          </Link>

          {/* Desktop navigation */}
          <div className="hidden items-center gap-7 lg:flex">
            {visibleNavItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={navLinkClass}
              >
                {item.label}
              </NavLink>
            ))}

            {isLoggedIn && !isWorker && (
              <NavLink to="/my-requests" className={navLinkClass}>
                My Requests
              </NavLink>
            )}
          </div>

          {/* Desktop account actions */}
          <div className="hidden items-center gap-3 lg:flex">
            {isLoggedIn ? (
              <>
                <Link
                  to={isWorker ? "/worker-tracking" : "/my-requests"}
                  className="flex max-w-48 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <UserRound size={17} className="shrink-0 text-blue-600" />
                  <span className="truncate">{userName}</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </nav>

        {/* Mobile navigation */}
        {menuOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-4 shadow-lg lg:hidden">
            <div className="flex flex-col gap-1">
              {visibleNavItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-3 text-sm font-medium ${
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-700 hover:bg-slate-50"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              {isLoggedIn && !isWorker && (
                <NavLink
                  to="/my-requests"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  My Requests
                </NavLink>
              )}
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
              {isLoggedIn ? (
                <div className="flex flex-col gap-3">
                  <Link
                    to={isWorker ? "/worker-tracking" : "/my-requests"}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-3 text-sm font-semibold text-blue-700"
                  >
                    <UserRound size={18} />
                    <span className="truncate">{userName}</span>
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-3 text-sm font-semibold hover:bg-red-50 hover:text-red-600"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg border border-slate-200 px-3 py-3 text-center text-sm font-semibold"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg bg-blue-600 px-3 py-3 text-center text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <Link
              to="/"
              className="text-lg font-extrabold tracking-tight text-blue-700"
            >
              SeekYourNeed
            </Link>

            <p className="mt-1 text-sm text-slate-500">
              A Reliable Platform to Find Skilled Workers Near You.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
            <Link to="/services" className="hover:text-blue-700">
              Services
            </Link>

            {!isWorker && (
              <Link to="/workers" className="hover:text-blue-700">
                Find Workers
              </Link>
            )}

            {isLoggedIn && !isWorker && (
              <Link to="/my-requests" className="hover:text-blue-700">
                My Requests
              </Link>
            )}

            <Link to="/about" className="hover:text-blue-700">
              About Us
            </Link>

            {!isLoggedIn && (
              <Link to="/login" className="hover:text-blue-700">
                Login
              </Link>
            )}
          </div>

          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} SeekYourNeed
          </p>
        </div>
      </footer>
    </div>
  );
}
