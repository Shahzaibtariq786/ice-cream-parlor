import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../common/ThemeToggle";
import { MenuIcon, CloseIcon } from "../common/Icons";

const BRAND_NAME = "Sweet Scoops";
const BRAND_SHORT = "SS";

function Navbar() {
  const { user, authLoading, logout } = useAuth();

  const navigate = useNavigate();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  // Close the mobile menu with the Escape key
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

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
      closeMenu();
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

  // Same links as before; role-based ones are added after auth has loaded
  const links = [
    { to: "/", label: "Home", end: true },
    { to: "/products", label: "Products" },
    { to: "/cart", label: "Cart" },
    { to: "/track-order", label: "Track Order" },
  ];

  if (!authLoading && user?.role === "user") {
    links.push({ to: "/my-orders", label: "My Orders" });
  }
  if (!authLoading && user?.role === "admin") {
    links.push({ to: "/admin", label: "Admin Dashboard" });
  }

  // Right-hand actions (desktop) / bottom actions (mobile menu)
  const renderAuth = (mobile) => {
    if (authLoading) return null;

    if (user) {
      return (
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className={`btn-outline ${mobile ? "w-full" : ""}`}
        >
          {isLoggingOut ? "Logging out..." : "Logout"}
        </button>
      );
    }

    return (
      <>
        <NavLink
          to="/login"
          onClick={closeMenu}
          className={mobile ? "mobile-nav-link" : "nav-link"}
        >
          Login
        </NavLink>
        <Link
          to="/register"
          onClick={closeMenu}
          className={`btn ${mobile ? "w-full" : ""}`}
        >
          Register
        </Link>
      </>
    );
  };

  return (
    // sticky = stays at the top while scrolling, without needing a spacer.
    <header className="sticky top-0 z-50 border-b-2 border-edge bg-page/95 backdrop-blur">
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6"
        aria-label="Main"
      >
        {/* Logo (left) */}
        <div className="flex flex-1 items-center">
          <Link
            to="/"
            onClick={closeMenu}
            className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            {/* Replace this span with <img src={logo} alt="Sweet Scoops" className="h-9 w-9" /> later */}
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-edge bg-accent font-heading text-sm text-on-accent">
              {BRAND_SHORT}
            </span>
            <span className="outline-heading font-heading text-logo text-strong">
              {BRAND_NAME}
            </span>
          </Link>
        </div>

        {/* Links (center, desktop) */}
        <div className="hidden items-center gap-7 lg:flex">
          {links.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} className="nav-link">
              {label}
            </NavLink>
          ))}
        </div>

        {/* Actions (right) */}
        <div className="flex flex-1 items-center justify-end gap-2 sm:gap-3">
          <ThemeToggle />

          <div className="hidden items-center gap-4 lg:flex">
            {renderAuth(false)}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="icon-btn lg:hidden"
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div id="mobile-menu" className="border-t-2 border-edge bg-page lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3 sm:px-6">
            {links.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={closeMenu}
                className="mobile-nav-link"
              >
                {label}
              </NavLink>
            ))}

            <div className="mt-2 flex flex-col gap-3 border-t border-line pt-4 pb-1">
              {renderAuth(true)}
            </div>
          </div>
        </div>
      )}

      {/* Logout Error */}
      {logoutError && (
        <div className="mx-auto max-w-7xl px-4 pb-3 sm:px-6">
          <p className="text-sm font-medium text-danger">{logoutError}</p>
        </div>
      )}
    </header>
  );
}

export default Navbar;