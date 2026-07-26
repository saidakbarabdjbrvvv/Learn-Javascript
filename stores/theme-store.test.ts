/**
 * Theme Store unit tests
 * Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.6, 7.7
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { useThemeStore } from "./theme-store";

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock document.cookie
let cookieStore = "";

// Mock document.documentElement
const mockClassList = {
  add: vi.fn(),
  remove: vi.fn(),
};

describe("useThemeStore", () => {
  beforeEach(() => {
    // Reset store state
    useThemeStore.setState({
      theme: "light",
      isLoaded: false,
    });
    mockFetch.mockReset();
    cookieStore = "";
    mockClassList.add.mockReset();
    mockClassList.remove.mockReset();

    // Mock document.cookie
    Object.defineProperty(document, "cookie", {
      get: () => cookieStore,
      set: (value: string) => {
        // Parse and store just the key=value part
        const parts = value.split(";");
        const [keyVal] = parts;
        const [key] = keyVal.split("=");
        // Remove existing cookie with same key
        const existing = cookieStore
          .split("; ")
          .filter((c) => !c.startsWith(`${key}=`));
        existing.push(keyVal);
        cookieStore = existing.filter(Boolean).join("; ");
      },
      configurable: true,
    });

    // Mock document.documentElement
    Object.defineProperty(document, "documentElement", {
      value: { classList: mockClassList },
      configurable: true,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("initial state", () => {
    it("boshlang'ich holatda theme 'light', isLoaded false bo'lishi kerak", () => {
      const state = useThemeStore.getState();
      expect(state.theme).toBe("light");
      expect(state.isLoaded).toBe(false);
    });
  });

  describe("toggleTheme", () => {
    it("light dan dark ga almashadi", () => {
      useThemeStore.setState({ theme: "light" });

      useThemeStore.getState().toggleTheme();

      const state = useThemeStore.getState();
      expect(state.theme).toBe("dark");
    });

    it("dark dan light ga almashadi", () => {
      useThemeStore.setState({ theme: "dark" });

      useThemeStore.getState().toggleTheme();

      const state = useThemeStore.getState();
      expect(state.theme).toBe("light");
    });

    it("DOM ga dark class qo'shadi (dark temaga o'tganda)", () => {
      useThemeStore.setState({ theme: "light" });

      useThemeStore.getState().toggleTheme();

      expect(mockClassList.add).toHaveBeenCalledWith("dark");
    });

    it("DOM dan dark class olib tashlaydi (light temaga o'tganda)", () => {
      useThemeStore.setState({ theme: "dark" });

      useThemeStore.getState().toggleTheme();

      expect(mockClassList.remove).toHaveBeenCalledWith("dark");
    });

    it("cookie ga tema qiymatini saqlaydi", () => {
      useThemeStore.setState({ theme: "light" });

      useThemeStore.getState().toggleTheme();

      expect(cookieStore).toContain("theme-preference=dark");
    });

    it("PUT /api/theme endpointiga so'rov yuboradi", () => {
      mockFetch.mockResolvedValueOnce({ ok: true });
      useThemeStore.setState({ theme: "light" });

      useThemeStore.getState().toggleTheme();

      expect(mockFetch).toHaveBeenCalledWith("/api/theme", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: "dark" }),
      });
    });
  });

  describe("setTheme", () => {
    it("temani o'rnatadi va DOM ni yangilaydi", () => {
      useThemeStore.getState().setTheme("dark");

      const state = useThemeStore.getState();
      expect(state.theme).toBe("dark");
      expect(mockClassList.add).toHaveBeenCalledWith("dark");
    });

    it("light temani o'rnatganda dark classni olib tashlaydi", () => {
      useThemeStore.getState().setTheme("light");

      expect(mockClassList.remove).toHaveBeenCalledWith("dark");
    });
  });

  describe("loadPersistedTheme", () => {
    it("cookie dan temani yuklaydi (Requirement 7.4)", () => {
      cookieStore = "theme-preference=dark";

      useThemeStore.getState().loadPersistedTheme();

      const state = useThemeStore.getState();
      expect(state.theme).toBe("dark");
      expect(state.isLoaded).toBe(true);
      expect(mockClassList.add).toHaveBeenCalledWith("dark");
    });

    it("cookie bo'lmasa OS preference dan yuklaydi (Requirement 7.6)", () => {
      cookieStore = "";
      // Mock window.matchMedia
      Object.defineProperty(window, "matchMedia", {
        value: vi.fn().mockImplementation((query: string) => ({
          matches: query === "(prefers-color-scheme: dark)",
          media: query,
        })),
        configurable: true,
      });

      useThemeStore.getState().loadPersistedTheme();

      const state = useThemeStore.getState();
      expect(state.theme).toBe("dark");
      expect(state.isLoaded).toBe(true);
    });

    it("cookie va OS preference bo'lmasa light default qo'llanadi (Requirement 7.7)", () => {
      cookieStore = "";
      Object.defineProperty(window, "matchMedia", {
        value: vi.fn().mockImplementation((query: string) => ({
          matches: false,
          media: query,
        })),
        configurable: true,
      });

      useThemeStore.getState().loadPersistedTheme();

      const state = useThemeStore.getState();
      expect(state.theme).toBe("light");
      expect(state.isLoaded).toBe(true);
    });

    it("isLoaded ni true qiladi", () => {
      cookieStore = "theme-preference=light";

      useThemeStore.getState().loadPersistedTheme();

      expect(useThemeStore.getState().isLoaded).toBe(true);
    });
  });

  describe("persistTheme", () => {
    it("cookie ga temani saqlaydi", async () => {
      mockFetch.mockResolvedValueOnce({ ok: true });

      await useThemeStore.getState().persistTheme("dark");

      expect(cookieStore).toContain("theme-preference=dark");
    });

    it("PUT /api/theme ga so'rov yuboradi (Requirement 7.3)", async () => {
      mockFetch.mockResolvedValueOnce({ ok: true });

      await useThemeStore.getState().persistTheme("dark");

      expect(mockFetch).toHaveBeenCalledWith("/api/theme", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: "dark" }),
      });
    });

    it("network xatosida xato tashlamasligi kerak (Requirement 7.5)", async () => {
      mockFetch.mockRejectedValueOnce(new Error("Network error"));

      // Should not throw
      await expect(
        useThemeStore.getState().persistTheme("dark")
      ).resolves.toBeUndefined();

      // Cookie still set
      expect(cookieStore).toContain("theme-preference=dark");
    });
  });
});
