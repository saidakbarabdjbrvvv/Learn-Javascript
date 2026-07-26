import { create } from "zustand";

type Theme = "light" | "dark";

interface ThemeStore {
  theme: Theme;
  isLoaded: boolean;

  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  loadPersistedTheme: () => void;
  persistTheme: (theme: Theme) => Promise<void>;
}

const THEME_COOKIE_NAME = "theme-preference";

/**
 * Cookie dan tema qiymatini o'qish
 */
function getThemeFromCookie(): Theme | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${THEME_COOKIE_NAME}=`));
  if (!match) return null;
  const value = match.split("=")[1];
  if (value === "light" || value === "dark") return value;
  return null;
}

/**
 * Cookie ga tema qiymatini yozish (1 yil muddatli)
 */
function setThemeCookie(theme: Theme): void {
  if (typeof document === "undefined") return;
  const maxAge = 60 * 60 * 24 * 365; // 1 yil
  document.cookie = `${THEME_COOKIE_NAME}=${theme};path=/;max-age=${maxAge};SameSite=Lax`;
}

/**
 * OS preference ni tekshirish
 */
function getOSThemePreference(): Theme | null {
  if (typeof window === "undefined") return null;
  if (!window.matchMedia) return null;
  if (window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
  if (window.matchMedia("(prefers-color-scheme: light)").matches) return "light";
  return null;
}

/**
 * HTML element ga dark class qo'shish/olib tashlash
 */
function applyThemeToDOM(theme: Theme): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  theme: "light",
  isLoaded: false,

  toggleTheme: () => {
    const currentTheme = get().theme;
    const newTheme: Theme = currentTheme === "light" ? "dark" : "light";
    applyThemeToDOM(newTheme);
    set({ theme: newTheme });
    // Persist asynchronously (non-blocking for 300ms requirement)
    get().persistTheme(newTheme);
  },

  setTheme: (theme: Theme) => {
    applyThemeToDOM(theme);
    set({ theme });
  },

  loadPersistedTheme: () => {
    // 1. Cookie dan tekshirish
    const cookieTheme = getThemeFromCookie();
    if (cookieTheme) {
      applyThemeToDOM(cookieTheme);
      set({ theme: cookieTheme, isLoaded: true });
      return;
    }

    // 2. OS preference tekshirish
    const osTheme = getOSThemePreference();
    if (osTheme) {
      applyThemeToDOM(osTheme);
      set({ theme: osTheme, isLoaded: true });
      return;
    }

    // 3. Default: light
    applyThemeToDOM("light");
    set({ theme: "light", isLoaded: true });
  },

  persistTheme: async (theme: Theme) => {
    // Cookie ga saqlash (barcha foydalanuvchilar uchun)
    setThemeCookie(theme);

    // Authenticated foydalanuvchilar uchun serverga ham yuborish
    try {
      await fetch("/api/theme", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme }),
      });
    } catch {
      // Network xatosi bo'lsa ham tema cookie da saqlangan
      // Requirement 7.5: sessiya uchun saqlangan qoladi
    }
  },
}));
