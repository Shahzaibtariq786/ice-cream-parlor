import { Link, NavLink } from "react-router-dom";

const linkClass = ({ isActive }) =>
  `transition hover:text-pink-700 ${isActive ? "font-semibold text-pink-700" : "text-gray-700"}`;

function Navbar() {
  return (
    <header className="border-b border-pink-100 bg-white">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
        <Link to="/" className="text-xl font-extrabold text-pink-700">
          Sweet Scoops
        </Link>
        <div className="flex flex-wrap items-center gap-5 text-sm">
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/products" className={linkClass}>Products</NavLink>
          <NavLink to="/cart" className={linkClass}>Cart</NavLink>
          <NavLink to="/my-orders" className={linkClass}>My Orders</NavLink>
          <NavLink to="/login" className={linkClass}>Login</NavLink>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
