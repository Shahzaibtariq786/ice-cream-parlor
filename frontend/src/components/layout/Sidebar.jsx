import { NavLink } from "react-router-dom";

const links = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/products", label: "Manage Products" },
  { to: "/admin/orders", label: "Manage Orders" },
];

function Sidebar() {
  return (
    <aside className="w-full shrink-0 rounded-xl border border-pink-100 bg-white p-4 md:w-60">
      <h2 className="mb-4 font-bold text-gray-900">Admin Menu</h2>
      <nav className="flex flex-col gap-2">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 text-sm ${isActive ? "bg-pink-100 font-semibold text-pink-800" : "text-gray-700 hover:bg-pink-50"}`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
