import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "theme"; // "light" | "dark"
const listeners = new Set();

// index.html applies the saved theme before React loads (no flash),
// so the <html> class is the single source of truth. First visit = light.
function readTheme() {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function subscribe(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function applyTheme(next) {
  document.documentElement.classList.toggle("dark", next === "dark");
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // storage unavailable: theme still works for this visit
  }
  listeners.forEach((listener) => listener());
}

// No context needed: every component using this hook stays in sync
// (e.g. the public Navbar toggle and the admin TopBar toggle).
function useTheme() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "light");

  const toggle = useCallback(
    () => applyTheme(readTheme() === "dark" ? "light" : "dark"),
    []
  );

  return { theme, isDark: theme === "dark", toggle, setTheme: applyTheme };
}

export default useTheme;