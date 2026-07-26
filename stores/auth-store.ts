import { create } from "zustand";
import type { AuthenticatedUser } from "@/types/auth";

interface AuthStore {
  user: AuthenticatedUser | null;
  isLoading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  setUser: (user: AuthenticatedUser | null) => void;
  fetchSession: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isLoading: false,
  error: null,

  /**
   * Joriy sessiyani serverdan o'qib, auth holatini tiklaydi.
   * Sahifa yuklanganda AuthInitializer orqali chaqiriladi.
   */
  fetchSession: async () => {
    try {
      const response = await fetch("/api/auth/me");
      if (!response.ok) {
        set({ user: null });
        return;
      }
      const data = await response.json();
      if (data.success) {
        set({ user: data.data });
      } else {
        set({ user: null });
      }
    } catch {
      set({ user: null });
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (!data.success) {
        set({ isLoading: false, error: data.error.message });
        return;
      }

      set({ user: data.data, isLoading: false, error: null });
      // Redirect to dashboard after successful login (navigation must not flip success state)
      try {
        window.location.href = "/dashboard";
      } catch {
        /* navigation not available (e.g. test env) — ignore */
      }
    } catch {
      set({ isLoading: false, error: "Tarmoq xatosi. Qayta urinib ko'ring." });
    }
  },

  register: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (!data.success) {
        set({ isLoading: false, error: data.error.message });
        return;
      }

      set({ user: data.data, isLoading: false, error: null });
      // Redirect to lessons after successful registration (navigation must not flip success state)
      try {
        window.location.href = "/lessons";
      } catch {
        /* navigation not available (e.g. test env) — ignore */
      }
    } catch {
      set({ isLoading: false, error: "Tarmoq xatosi. Qayta urinib ko'ring." });
    }
  },

  logout: async () => {
    set({ isLoading: true, error: null });
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      set({ user: null, isLoading: false, error: null });
      // Redirect to home after logout (navigation must not flip success state)
      try {
        window.location.href = "/";
      } catch {
        /* navigation not available (e.g. test env) — ignore */
      }
    } catch {
      set({ isLoading: false, error: "Tizimdan chiqishda xatolik" });
    }
  },

  clearError: () => set({ error: null }),
  setUser: (user) => set({ user }),
}));
