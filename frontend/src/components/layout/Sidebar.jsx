import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  DashboardIcon,
  ProductsIcon,
  OrdersIcon,
  CloseIcon,
  ChevronLeftIcon,
  HomeIcon,
} from "../common/Icons";

const BRAND_NAME = "Sweet Scoops";
const BRAND_SHORT = "SS";

const links = [
  { to: "/admin", label: "Dashboard", end: true, icon: DashboardIcon },
  { to: "/admin/products", label: "Manage Products", icon: ProductsIcon },
  { to: "/admin/orders", label: "Manage Orders", icon: OrdersIcon },
  { to: "/", label: "Homepage", icon: HomeIcon },
];

/*
  Desktop (md+): fixed on the left, expanded <-> icons only.
  Mobile: off-canvas drawer, always shows labels.
*/
function Sidebar({ collapsed, mobileOpen, onToggleCollapse, onCloseMobile }) {
  const { user } = useAuth();

  // Hide text only on md+ when collapsed (mobile drawer always shows text)
  const hideWhenCollapsed = collapsed ? "md:hidden" : "";

  // Field names on `user` are assumed: change them here if yours differ
  const displayName = user?.name || user?.email || "Admin";
  const roleLabel = String(user?.role || "admin");
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-(--sidebar-w) flex-col border-r-2 border-edge bg-card-blue transition-[width,translate] duration-200 md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "md:w-(--sidebar-w-collapsed)" : ""}`}
      >
        {/* Brand */}
        <div
          className={`flex h-16 shrink-0 items-center gap-3 border-b-2 border-edge px-4 ${
            collapsed ? "md:justify-center md:px-0" : ""
          }`}
        >
          {/* Replace this span with <img src={logo} alt="Sweet Scoops" className="h-9 w-9" /> later */}
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-edge bg-accent font-heading text-sm text-on-accent">
            {BRAND_SHORT}
          </span>
          <span className={`min-w-0 ${hideWhenCollapsed}`}>
            <span className="outline-heading block truncate font-heading text-logo text-strong">
              {BRAND_NAME}
            </span>
            <span className="block text-label-sm tracking-widest text-muted uppercase">
              Admin Panel
            </span>
          </span>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close menu"
            className="icon-btn ml-auto md:hidden"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Links */}
        <nav className="flex flex-1 flex-col gap-2 p-3" aria-label="Admin menu">
          {links.map(({ to, label, end, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onCloseMobile}
              aria-label={label}
              className={({ isActive }) =>
                `group relative flex h-10 items-center gap-3 rounded-control border-2 px-3 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                  collapsed ? "md:justify-center md:px-0" : ""
                } ${
                  isActive
                    ? "border-edge bg-accent-soft font-bold text-accent-ink shadow-[0_3px_0_0_var(--color-edge)]"
                    : "border-transparent font-medium text-body hover:bg-nav-hover hover:text-strong"
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className={`truncate ${hideWhenCollapsed}`}>{label}</span>

              {/* Tooltip (desktop, collapsed only) */}
              {collapsed && (
                <span
                  role="tooltip"
                  className="pointer-events-none absolute left-full ml-3 hidden rounded-control bg-ink px-2.5 py-1 text-xs font-medium whitespace-nowrap text-page opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 md:block"
                >
                  {label}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer: signed-in user + collapse toggle */}
        <div className="shrink-0 space-y-2 border-t-2 border-edge p-3">
          <div
            className={`flex items-center gap-3 rounded-tile border-2 border-edge bg-tile p-2 ${
              collapsed
                ? "md:justify-center md:border-0 md:bg-transparent md:p-0"
                : ""
            }`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-edge bg-accent font-heading text-sm text-on-accent">
              {initial}
            </span>
            <span className={`min-w-0 ${hideWhenCollapsed}`}>
              <span className="block truncate text-label-lg font-bold text-strong">
                {displayName}
              </span>
              <span className="block text-label-sm text-muted capitalize">
                {roleLabel}
              </span>
            </span>
          </div>

          <div className="hidden md:block">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              className={`flex h-10 w-full items-center gap-3 rounded-control text-sm font-medium text-body transition-colors hover:bg-nav-hover hover:text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                collapsed ? "justify-center" : "px-3"
              }`}
            >
              <ChevronLeftIcon
                className={`h-5 w-5 shrink-0 transition-transform ${
                  collapsed ? "rotate-180" : ""
                }`}
              />
              {!collapsed && <span>Collapse</span>}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
