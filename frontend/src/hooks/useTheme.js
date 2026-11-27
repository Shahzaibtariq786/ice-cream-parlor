import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "theme"; // "light" | "dark"

// index.html applies the saved theme before React loads (no flash),
// so we simply read what it set. First visit = light.
function getInitialTheme() {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // storage unavailable (private mode etc.): theme still works for this visit
    }
  }, [theme]);

  const toggle = useCallback(
    () => setTheme((t) => (t === "dark" ? "light" : "dark")),
    []
  );

  return { theme, isDark: theme === "dark", toggle };
}

export default useTheme;