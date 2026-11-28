import { NavLink , Link} from "react-router-dom";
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
  // Hide text only on md+ when collapsed (mobile drawer always shows text)
  const hideWhenCollapsed = collapsed ? "md:hidden" : "";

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
        className={`surface fixed inset-y-0 left-0 z-40 flex w-(--sidebar-w) flex-col border-r border-line transition-[width,translate] duration-200 md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "md:w-(--sidebar-w-collapsed)" : ""}`}
      >
        {/* Brand */}
        <div
          className={`flex h-16 shrink-0 items-center gap-3 border-b border-line px-4 ${
            collapsed ? "md:justify-center md:px-0" : ""
          }`}
        >
          {/* Replace this span with <img src={logo} alt="Sweet Scoops" className="h-9 w-9" /> later */}
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-edge bg-accent text-sm font-extrabold text-on-accent">
            {BRAND_SHORT}
          </span>
          <span className={`truncate text-lg font-extrabold text-strong ${hideWhenCollapsed}`}>
            {BRAND_NAME}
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
        <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Admin menu">
          {links.map(({ to, label, end, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onCloseMobile}
              aria-label={label}
              className={({ isActive }) =>
                `group relative flex h-10 items-center gap-3 rounded-control px-3 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/60 ${
                  collapsed ? "md:justify-center md:px-0" : ""
                } ${
                  isActive
                    ? "bg-accent-soft font-bold text-accent-ink"
                    : "font-medium text-body hover:bg-hover hover:text-strong"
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

        {/* Collapse toggle (desktop only) */}
        <div className="hidden shrink-0 border-t border-line p-3 md:block">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className={`flex h-10 w-full items-center gap-3 rounded-control text-sm font-medium text-body transition-colors hover:bg-hover hover:text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/60 ${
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
      </aside>
    </>
  );
}

export default Sidebar;