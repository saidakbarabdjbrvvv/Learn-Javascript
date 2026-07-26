"use client";

import { useEffect } from "react";
import { useThemeStore } from "@/stores/theme-store";

/**
 * ThemeInitializer — client-side component that syncs the theme class on the <html> element
 * with the user's persisted preference (cookie or OS preference).
 * 
 * The server already reads the cookie and applies the initial class to prevent FOUC.
 * This component handles runtime updates (e.g., if the user changes theme via toggle).
 */
export function ThemeInitializer() {
  const { loadPersistedTheme } = useThemeStore();

  useEffect(() => {
    // Load the persisted theme from cookie or OS preference
    loadPersistedTheme();

    // Listen for OS preference changes when no cookie is set
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleChange = (e: MediaQueryListEvent) => {
      // Only apply OS preference if no explicit theme cookie exists
      const themeCookie = document.cookie
        .split("; ")
        .find((row) => row.startsWith("theme-preference="));

      if (!themeCookie) {
        document.documentElement.classList.toggle("dark", e.matches);
      }
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [loadPersistedTheme]);

  return null;
}
