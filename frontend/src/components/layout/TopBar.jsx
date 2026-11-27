import useTheme from "../../hooks/useTheme";
import {
  MenuIcon,
  SearchIcon,
  BellIcon,
  UserIcon,
  SunIcon,
  MoonIcon,
} from "../common/Icons";

function TopBar({ onMenuClick }) {
  const { isDark, toggle } = useTheme();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-page/90 px-4 backdrop-blur sm:px-6">
      {/* Mobile menu button */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open menu"
        className="icon-btn md:hidden"
      >
        <MenuIcon />
      </button>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <label className="relative hidden sm:block">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">
            <SearchIcon />
          </span>
          <input
            type="text"
            placeholder="Search"
            className="search-field w-56 lg:w-72"
          />
        </label>

        <button
          type="button"
          onClick={toggle}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          className="icon-btn"
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </button>

        <button type="button" aria-label="Notifications" className="icon-btn">
          <BellIcon />
        </button>

        {/* Placeholder avatar: swap <UserIcon /> for <img className="h-full w-full object-cover" ... /> later */}
        <div
          aria-label="Profile"
          className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-surface text-muted"
        >
          <UserIcon />
        </div>
      </div>
    </header>
  );
}

export default TopBar;