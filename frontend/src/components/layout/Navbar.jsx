
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

const linkClass = ({ isActive }) =>
  `transition hover:text-pink-700 ${
    isActive
      ? "font-semibold text-pink-700"
      : "text-gray-700"
  }`;

function Navbar() {
  const { user, authLoading, logout } = useAuth();

  const navigate = useNavigate();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // Handle logout with confirmation
  const handleLogout = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to logout? We hope to see you again soon!"
    );

    if (!confirmed) return;

    setIsLoggingOut(true);
    setLogoutError("");

    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      setLogoutError(
        error.response?.data?.message ||
          "Could not logout. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="border-b border-pink-100 bg-white">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">

        {/* Logo */}
        <Link
          to="/"
          className="text-xl font-extrabold text-pink-700"
        >
          Sweet Scoops
        </Link>

        {/* Navigation Links */}
        <div className="flex flex-wrap items-center gap-5 text-sm">

          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>

          <NavLink to="/products" className={linkClass}>
            Products
          </NavLink>

          <NavLink to="/cart" className={linkClass}>
            Cart
          </NavLink>
          <NavLink to="/track-order" className={linkClass}>
            Track Order
          </NavLink>

          {!authLoading && user && (
            <>
              {user.role === "user" && (
                <NavLink to="/my-orders" className={linkClass}>
                  My Orders
                </NavLink>
              )}

              {user.role === "admin" && (
                <NavLink to="/admin" className={linkClass}>
                  Admin Dashboard
                </NavLink>
              )}

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="font-medium text-red-600 transition hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoggingOut ? "Logging out..." : "Logout"}
              </button>
            </>
          )}

          {!authLoading && !user && (
            <>
              <NavLink to="/login" className={linkClass}>
                Login
              </NavLink>

              <NavLink to="/register" className={linkClass}>
                Register
              </NavLink>
            </>
          )}
        </div>
      </nav>

      {/* Logout Error */}
      {logoutError && (
        <div className="mx-auto max-w-7xl px-5 pb-3">
          <p className="text-sm text-red-600">
            {logoutError}
          </p>
        </div>
      )}
    </header>
  );
}

export default Navbar;
