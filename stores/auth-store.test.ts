/**
 * Auth Store unit tests
 * Validates: Requirements 1.1, 1.3, 9.3
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { useAuthStore } from "./auth-store";

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe("useAuthStore", () => {
  beforeEach(() => {
    // Reset store state before each test
    useAuthStore.setState({
      user: null,
      isLoading: false,
      error: null,
    });
    mockFetch.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("initial state", () => {
    it("boshlang'ich holatda user null, isLoading false, error null bo'lishi kerak", () => {
      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });
  });

  describe("login", () => {
    it("muvaffaqiyatli login da user ni set qiladi", async () => {
      const mockUser = { id: "1", email: "test@example.com", themePreference: "dark" };
      mockFetch.mockResolvedValueOnce({
        json: async () => ({ success: true, data: mockUser }),
      });

      await useAuthStore.getState().login("test@example.com", "password123");

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });

    it("login boshlanishida isLoading true bo'ladi", async () => {
      mockFetch.mockImplementationOnce(() => {
        // Check state during fetch
        expect(useAuthStore.getState().isLoading).toBe(true);
        return Promise.resolve({
          json: async () => ({ success: true, data: { id: "1", email: "test@example.com" } }),
        });
      });

      await useAuthStore.getState().login("test@example.com", "password123");
    });

    it("login xatosida error xabarini set qiladi", async () => {
      mockFetch.mockResolvedValueOnce({
        json: async () => ({
          success: false,
          error: { code: "AUTH_ERROR", message: "Login ma'lumotlari noto'g'ri" },
        }),
      });

      await useAuthStore.getState().login("test@example.com", "wrongpass");

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBe("Login ma'lumotlari noto'g'ri");
    });

    it("tarmoq xatosida umumiy xato xabarini set qiladi", async () => {
      mockFetch.mockRejectedValueOnce(new Error("Network error"));

      await useAuthStore.getState().login("test@example.com", "password123");

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBe("Tarmoq xatosi. Qayta urinib ko'ring.");
    });

    it("to'g'ri endpoint va body bilan fetch qiladi", async () => {
      mockFetch.mockResolvedValueOnce({
        json: async () => ({ success: true, data: { id: "1", email: "test@example.com" } }),
      });

      await useAuthStore.getState().login("test@example.com", "mypassword");

      expect(mockFetch).toHaveBeenCalledWith("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "test@example.com", password: "mypassword" }),
      });
    });
  });

  describe("register", () => {
    it("muvaffaqiyatli register da user ni set qiladi", async () => {
      const mockUser = { id: "2", email: "new@example.com" };
      mockFetch.mockResolvedValueOnce({
        json: async () => ({ success: true, data: mockUser }),
      });

      await useAuthStore.getState().register("new@example.com", "password123");

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });

    it("register xatosida error xabarini set qiladi", async () => {
      mockFetch.mockResolvedValueOnce({
        json: async () => ({
          success: false,
          error: { code: "DUPLICATE_EMAIL", message: "Bu email allaqachon ro'yxatdan o'tgan" },
        }),
      });

      await useAuthStore.getState().register("existing@example.com", "password123");

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBe("Bu email allaqachon ro'yxatdan o'tgan");
    });

    it("tarmoq xatosida umumiy xato xabarini set qiladi", async () => {
      mockFetch.mockRejectedValueOnce(new Error("Network error"));

      await useAuthStore.getState().register("new@example.com", "password123");

      const state = useAuthStore.getState();
      expect(state.error).toBe("Tarmoq xatosi. Qayta urinib ko'ring.");
    });

    it("to'g'ri endpoint va body bilan fetch qiladi", async () => {
      mockFetch.mockResolvedValueOnce({
        json: async () => ({ success: true, data: { id: "2", email: "new@example.com" } }),
      });

      await useAuthStore.getState().register("new@example.com", "securepass");

      expect(mockFetch).toHaveBeenCalledWith("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "new@example.com", password: "securepass" }),
      });
    });
  });

  describe("logout", () => {
    it("muvaffaqiyatli logout da user ni null qiladi", async () => {
      // Set user first
      useAuthStore.setState({ user: { id: "1", email: "test@example.com" } });
      mockFetch.mockResolvedValueOnce({
        json: async () => ({ success: true, data: { message: "Tizimdan chiqildi" } }),
      });

      await useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });

    it("logout xatosida error set qiladi", async () => {
      useAuthStore.setState({ user: { id: "1", email: "test@example.com" } });
      mockFetch.mockRejectedValueOnce(new Error("Network error"));

      await useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBe("Tizimdan chiqishda xatolik");
    });

    it("POST /api/auth/logout ga so'rov yuboradi", async () => {
      mockFetch.mockResolvedValueOnce({
        json: async () => ({ success: true, data: { message: "Tizimdan chiqildi" } }),
      });

      await useAuthStore.getState().logout();

      expect(mockFetch).toHaveBeenCalledWith("/api/auth/logout", { method: "POST" });
    });
  });

  describe("clearError", () => {
    it("error ni null ga o'zgartiradi", () => {
      useAuthStore.setState({ error: "Biror xato" });

      useAuthStore.getState().clearError();

      expect(useAuthStore.getState().error).toBeNull();
    });
  });
});
