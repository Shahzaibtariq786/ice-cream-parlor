import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import useTheme from "../../hooks/useTheme"; // assumed default export, see notes
import { MenuIcon, CloseIcon } from "../common/Icons";
import { lockScroll, unlockScroll } from "../../utils/scrollLock";
import MenuOverlay from "./MenuOverlay";
import Headerlogo from "../../assets/logos/new-logo.svg"
const MENU_ID = "site-menu";

// Put the exported logo in public/ (for example /logo.svg) and set src here.
// Use the logo's real width and height so the page does not jump while it loads.
const LOGO = { src: `${Headerlogo}`, width: 120, height: 50 };

const MENU_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/products", label: "Our Menu" },
  { to: "/cart", label: "Cart" },
  { to: "/checkout", label: "Checkout" },
  { to: "/my-orders", label: "My Orders" }, // logged-out users are sent to login by RequireAuth
];

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const iconProps = {
  viewBox: "0 0 24 24",
  className: "h-5 w-5",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

function SunIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg {...iconProps}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function Navbar() {
  const { user, authLoading, logout } = useAuth();
  const { isDark, toggle } = useTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const headerRef = useRef(null);
  const menuButtonRef = useRef(null);

  const closeMenu = () => setMenuOpen(false);

  // Close the menu when the route changes (for example the browser back button)
  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    setMenuOpen(false);
  }

  // While the menu is open: pause page scroll, Esc closes, Tab stays inside the menu
  useEffect(() => {
    if (!menuOpen) return undefined;

    lockScroll();

    // Move focus to the first menu link once the overlay is visible
    const focusFrame = requestAnimationFrame(() => {
      document.getElementById(MENU_ID)?.querySelector("a")?.focus();
    });

    const getFocusable = () =>
      [headerRef.current, document.getElementById(MENU_ID)]
        .filter(Boolean)
        .flatMap((scope) => [...scope.querySelectorAll(FOCUSABLE)])
        .filter((el) => !el.closest("[inert]"));

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;

      const items = getFocusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", onKeyDown);
      unlockScroll();
    };
  }, [menuOpen]);

  // Handle logout with confirmation (same behaviour as before)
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
        error.response?.data?.message || "Could not logout. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  const extraLinks = [{ to: "/track-order", label: "Track Order" }];
  if (!authLoading && user?.role === "admin") {
    extraLinks.push({ to: "/admin", label: "Admin Dashboard" });
  }

  const renderAuth = () => {
    // Keeps the space reserved so the header does not jump after auth loads
    if (authLoading) return <span className="inline-block h-10 w-24" aria-hidden="true" />;

    if (user) {
      return (
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="btn-outline"
        >
          {isLoggingOut ? "Logging out..." : "Log out"}
        </button>
      );
    }

    return (
      <Link to="/login" onClick={closeMenu} className="btn-outline">
        Log in
      </Link>
    );
  };

  return (
    <>
      {/* sticky = stays at the top while scrolling, without needing a spacer. */}
      <header ref={headerRef} className="sticky top-0 z-50 bg-sf-header text-sf-on-header">
        <nav
          className="mx-auto flex h-[72px] max-h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:h-[90px] sm:px-8 lg:px-12"
          aria-label="Main"
        >
          {/* Logo (left) */}
          <Link
            to="/"
            onClick={closeMenu}
            aria-label="Sweet Scoops, home"
            className="rounded-lg focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-current"
          >
            {LOGO.src ? (
              <img
                src={LOGO.src}
                alt=""
                width={LOGO.width}
                height={LOGO.height}
                className="h-12 w-auto sm:h-14"
              />
            ) : (
              // Temporary wordmark until the logo is exported from Figma
              <span className="block font-heading text-2xl leading-[0.9] font-extrabold tracking-tight sm:text-3xl">
                Sweet
                <br />
                Scoops
              </span>
            )}
          </Link>

          {/* Actions (right) */}
          <div className="flex items-center gap-3 pb-1.5">
            {renderAuth()}

            <button
              type="button"
              onClick={toggle}
              aria-label={isDark ? "Switch to the light scheme" : "Switch to the dark scheme"}
              className="btn-round"
            >
              {isDark ? <SunIcon /> : <MoonIcon />}
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls={MENU_ID}
              className="btn-round"
            >
              {/* The two icons swap with a small turn: the hamburger becomes a cross */}
              <span className="relative block h-5 w-5">
                <span
                  className={`absolute inset-0 transition-all duration-200 motion-reduce:transition-none ${
                    menuOpen ? "scale-50 rotate-90 opacity-0" : ""
                  }`}
                >
                  <MenuIcon />
                </span>
                <span
                  className={`absolute inset-0 transition-all duration-200 motion-reduce:transition-none ${
                    menuOpen ? "" : "scale-50 -rotate-90 opacity-0"
                  }`}
                >
                  <CloseIcon />
                </span>
              </span>
            </button>
          </div>
        </nav>

        {/* Logout error */}
        {logoutError && (
          <p role="alert" className="mx-auto max-w-[1440px] px-4 pb-3 text-sm font-semibold sm:px-8 lg:px-12">
            {logoutError}
          </p>
        )}
      </header>

      <MenuOverlay
        id={MENU_ID}
        open={menuOpen}
        anchorRef={menuButtonRef}
        links={MENU_LINKS}
        extraLinks={extraLinks}
        onNavigate={closeMenu}
      />
    </>
  );
}

export default Navbar;