
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getCurrentUser, logoutUser } from "../lib/auth";

export default function Navbar() {
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const location = useLocation();
  const navigate = useNavigate();

  // Refresh the login status when the page changes.
  useEffect(() => {
    setCurrentUser(getCurrentUser());
  }, [location.pathname]);

  const isLoggedIn = Boolean(currentUser);
  const isWorker = currentUser?.role?.toLowerCase() === "worker";

  function handleLogout() {
    logoutUser();
    setCurrentUser(null);
    navigate("/");
  }

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Website logo */}
        <Link to="/" className="text-2xl font-bold text-blue-600">
          SeekYourNeed
        </Link>

        {/* Navigation links */}
        <div className="flex items-center gap-3 sm:gap-5">
          <Link
            to="/"
            className="hidden text-sm font-medium text-gray-700 hover:text-blue-600 sm:block"
          >
            Home
          </Link>

          {!isLoggedIn && (
            <>
              <Link
                to="/find-workers"
                className="hidden text-sm font-medium text-gray-700 hover:text-blue-600 sm:block"
              >
                Find Workers
              </Link>

              <Link
                to="/get-started"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Get Started
              </Link>
            </>
          )}

          {isLoggedIn && isWorker && (
            <Link
              to="/worker-tracking"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Worker Dashboard
            </Link>
          )}

          {isLoggedIn && !isWorker && (
            <Link
              to="/find-workers"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Find Workers
            </Link>
          )}

          {isLoggedIn && (
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
