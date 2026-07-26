/**
 * Progress Store unit tests
 * Validates: Requirements 5.1, 5.4, 5.8, 5.9, 9.3
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { useProgressStore, saveGuestProgressUpdate, getGuestProgress, clearGuestProgress } from "./progress-store";

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(global, "localStorage", { value: localStorageMock });

describe("useProgressStore", () => {
  beforeEach(() => {
    useProgressStore.setState({
      progress: null,
      pendingUpdates: [],
      isLoading: false,
      error: null,
    });
    mockFetch.mockReset();
    localStorageMock.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("initial state", () => {
    it("boshlang'ich holatda progress null, pendingUpdates bo'sh, isLoading false, error null", () => {
      const state = useProgressStore.getState();
      expect(state.progress).toBeNull();
      expect(state.pendingUpdates).toEqual([]);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });
  });

  describe("fetchProgress", () => {
    it("muvaffaqiyatli fetch da progress ni set qiladi", async () => {
      const mockProgress = {
        completedLessons: 5,
        completedQuizzes: 2,
        passedChallenges: 1,
        moduleProgress: [],
      };
      mockFetch.mockResolvedValueOnce({
        json: async () => ({ success: true, data: mockProgress }),
      });

      await useProgressStore.getState().fetchProgress();

      const state = useProgressStore.getState();
      expect(state.progress).toEqual(mockProgress);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });

    it("fetch boshlanishida isLoading true bo'ladi", async () => {
      mockFetch.mockImplementationOnce(() => {
        expect(useProgressStore.getState().isLoading).toBe(true);
        return Promise.resolve({
          json: async () => ({ success: true, data: { completedLessons: 0, completedQuizzes: 0, passedChallenges: 0, moduleProgress: [] } }),
        });
      });

      await useProgressStore.getState().fetchProgress();
    });

    it("API xatosida error set qiladi", async () => {
      mockFetch.mockResolvedValueOnce({
        json: async () => ({
          success: false,
          error: { code: "SERVER_ERROR", message: "Server xatosi" },
        }),
      });

      await useProgressStore.getState().fetchProgress();

      const state = useProgressStore.getState();
      expect(state.progress).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBe("Server xatosi");
    });

    it("tarmoq xatosida umumiy xato xabarini set qiladi", async () => {
      mockFetch.mockRejectedValueOnce(new Error("Network error"));

      await useProgressStore.getState().fetchProgress();

      const state = useProgressStore.getState();
      expect(state.progress).toBeNull();
      expect(state.error).toBe("Progress yuklashda xatolik yuz berdi.");
    });
  });

  describe("markLessonComplete", () => {
    it("optimistic update — completedLessons ni 1 ga oshiradi", async () => {
      useProgressStore.setState({
        progress: {
          completedLessons: 3,
          completedQuizzes: 1,
          passedChallenges: 0,
          moduleProgress: [],
        },
      });
      mockFetch.mockResolvedValueOnce({
        json: async () => ({ success: true, data: {} }),
      });

      await useProgressStore.getState().markLessonComplete("lesson-1");

      expect(useProgressStore.getState().progress?.completedLessons).toBe(4);
    });

    it("to'g'ri endpoint va body bilan POST qiladi", async () => {
      useProgressStore.setState({
        progress: { completedLessons: 0, completedQuizzes: 0, passedChallenges: 0, moduleProgress: [] },
      });
      mockFetch.mockResolvedValueOnce({
        json: async () => ({ success: true, data: {} }),
      });

      await useProgressStore.getState().markLessonComplete("lesson-abc");

      expect(mockFetch).toHaveBeenCalledWith("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: expect.stringContaining('"entityId":"lesson-abc"'),
      });
    });

    it("API xatosida pendingUpdates ga qo'shadi (Requirement 5.4)", async () => {
      useProgressStore.setState({
        progress: { completedLessons: 0, completedQuizzes: 0, passedChallenges: 0, moduleProgress: [] },
      });
      mockFetch.mockResolvedValueOnce({
        json: async () => ({
          success: false,
          error: { code: "SERVER_ERROR", message: "Xato" },
        }),
      });

      await useProgressStore.getState().markLessonComplete("lesson-1");

      const state = useProgressStore.getState();
      expect(state.pendingUpdates).toHaveLength(1);
      expect(state.pendingUpdates[0].type).toBe("lesson");
      expect(state.pendingUpdates[0].entityId).toBe("lesson-1");
      expect(state.error).toBe("Progress saqlanmadi. Keyinroq qayta uriniladi.");
    });

    it("tarmoq xatosida pendingUpdates ga qo'shadi", async () => {
      useProgressStore.setState({
        progress: { completedLessons: 0, completedQuizzes: 0, passedChallenges: 0, moduleProgress: [] },
      });
      mockFetch.mockRejectedValueOnce(new Error("Network error"));

      await useProgressStore.getState().markLessonComplete("lesson-2");

      const state = useProgressStore.getState();
      expect(state.pendingUpdates).toHaveLength(1);
      expect(state.pendingUpdates[0].entityId).toBe("lesson-2");
    });
  });

  describe("submitQuizScore", () => {
    it("optimistic update — completedQuizzes ni 1 ga oshiradi", async () => {
      useProgressStore.setState({
        progress: {
          completedLessons: 0,
          completedQuizzes: 2,
          passedChallenges: 0,
          moduleProgress: [],
        },
      });
      mockFetch.mockResolvedValueOnce({
        json: async () => ({ success: true, data: {} }),
      });

      await useProgressStore.getState().submitQuizScore("quiz-1", 85);

      expect(useProgressStore.getState().progress?.completedQuizzes).toBe(3);
    });

    it("score ni request body da yuboradi", async () => {
      useProgressStore.setState({
        progress: { completedLessons: 0, completedQuizzes: 0, passedChallenges: 0, moduleProgress: [] },
      });
      mockFetch.mockResolvedValueOnce({
        json: async () => ({ success: true, data: {} }),
      });

      await useProgressStore.getState().submitQuizScore("quiz-1", 90);

      const callBody = JSON.parse(mockFetch.mock.calls[0][1].body);
      expect(callBody.type).toBe("quiz");
      expect(callBody.entityId).toBe("quiz-1");
      expect(callBody.score).toBe(90);
      expect(callBody.status).toBe("completed");
    });

    it("xatoda pendingUpdates ga qo'shadi", async () => {
      useProgressStore.setState({
        progress: { completedLessons: 0, completedQuizzes: 0, passedChallenges: 0, moduleProgress: [] },
      });
      mockFetch.mockRejectedValueOnce(new Error("Network error"));

      await useProgressStore.getState().submitQuizScore("quiz-2", 75);

      const state = useProgressStore.getState();
      expect(state.pendingUpdates).toHaveLength(1);
      expect(state.pendingUpdates[0].type).toBe("quiz");
      expect(state.pendingUpdates[0].score).toBe(75);
    });
  });

  describe("markChallengePassed", () => {
    it("optimistic update — passedChallenges ni 1 ga oshiradi", async () => {
      useProgressStore.setState({
        progress: {
          completedLessons: 0,
          completedQuizzes: 0,
          passedChallenges: 3,
          moduleProgress: [],
        },
      });
      mockFetch.mockResolvedValueOnce({
        json: async () => ({ success: true, data: {} }),
      });

      await useProgressStore.getState().markChallengePassed("challenge-1");

      expect(useProgressStore.getState().progress?.passedChallenges).toBe(4);
    });

    it("to'g'ri body bilan POST qiladi", async () => {
      useProgressStore.setState({
        progress: { completedLessons: 0, completedQuizzes: 0, passedChallenges: 0, moduleProgress: [] },
      });
      mockFetch.mockResolvedValueOnce({
        json: async () => ({ success: true, data: {} }),
      });

      await useProgressStore.getState().markChallengePassed("challenge-x");

      const callBody = JSON.parse(mockFetch.mock.calls[0][1].body);
      expect(callBody.type).toBe("challenge");
      expect(callBody.entityId).toBe("challenge-x");
      expect(callBody.status).toBe("passed");
    });

    it("xatoda pendingUpdates ga qo'shadi", async () => {
      useProgressStore.setState({
        progress: { completedLessons: 0, completedQuizzes: 0, passedChallenges: 0, moduleProgress: [] },
      });
      mockFetch.mockRejectedValueOnce(new Error("Network error"));

      await useProgressStore.getState().markChallengePassed("challenge-1");

      const state = useProgressStore.getState();
      expect(state.pendingUpdates).toHaveLength(1);
      expect(state.pendingUpdates[0].type).toBe("challenge");
    });
  });

  describe("syncPendingUpdates", () => {
    it("pendingUpdates bo'sh bo'lsa hech narsa qilmaydi", async () => {
      await useProgressStore.getState().syncPendingUpdates();

      expect(mockFetch).not.toHaveBeenCalled();
    });

    it("muvaffaqiyatli sync da pendingUpdates ni tozalaydi", async () => {
      useProgressStore.setState({
        pendingUpdates: [
          { type: "lesson", entityId: "l-1", status: "completed", timestamp: "2024-01-01T00:00:00.000Z" },
          { type: "quiz", entityId: "q-1", status: "completed", score: 80, timestamp: "2024-01-01T00:00:00.000Z" },
        ],
      });
      mockFetch.mockResolvedValue({
        json: async () => ({ success: true, data: {} }),
      });

      await useProgressStore.getState().syncPendingUpdates();

      const state = useProgressStore.getState();
      expect(state.pendingUpdates).toEqual([]);
      expect(state.error).toBeNull();
    });

    it("ba'zi updates muvaffaqiyatsiz bo'lsa faqat ularni saqlaydi", async () => {
      useProgressStore.setState({
        pendingUpdates: [
          { type: "lesson", entityId: "l-1", status: "completed", timestamp: "2024-01-01T00:00:00.000Z" },
          { type: "quiz", entityId: "q-1", status: "completed", score: 80, timestamp: "2024-01-01T00:00:00.000Z" },
        ],
      });

      // Birinchi muvaffaqiyatli, ikkinchi doim xato
      let callCount = 0;
      mockFetch.mockImplementation(() => {
        callCount++;
        // Birinchi call (l-1) muvaffaqiyatli
        if (callCount === 1) {
          return Promise.resolve({ json: async () => ({ success: true, data: {} }) });
        }
        // Qolgan calls (q-1 uchun 3 ta retry) xato
        return Promise.reject(new Error("Network error"));
      });

      await useProgressStore.getState().syncPendingUpdates();

      const state = useProgressStore.getState();
      expect(state.pendingUpdates).toHaveLength(1);
      expect(state.pendingUpdates[0].entityId).toBe("q-1");
    }, 15000);
  });

  describe("mergeGuestProgress", () => {
    it("guest progress bo'sh bo'lsa hech narsa qilmaydi", async () => {
      await useProgressStore.getState().mergeGuestProgress();

      expect(mockFetch).not.toHaveBeenCalled();
    });

    it("guest progress ni /api/progress/sync ga POST qiladi", async () => {
      const guestUpdates = [
        { type: "lesson" as const, entityId: "l-1", status: "completed" as const, timestamp: "2024-01-01T00:00:00.000Z" },
      ];
      localStorageMock.setItem("guest_progress", JSON.stringify(guestUpdates));

      mockFetch.mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: { completedLessons: 1, completedQuizzes: 0, passedChallenges: 0, moduleProgress: [] },
        }),
      });

      await useProgressStore.getState().mergeGuestProgress();

      expect(mockFetch).toHaveBeenCalledWith("/api/progress/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates: guestUpdates }),
      });
    });

    it("muvaffaqiyatli merge da localStorage tozalanadi", async () => {
      const guestUpdates = [
        { type: "lesson" as const, entityId: "l-1", status: "completed" as const, timestamp: "2024-01-01T00:00:00.000Z" },
      ];
      localStorageMock.setItem("guest_progress", JSON.stringify(guestUpdates));

      mockFetch.mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: { completedLessons: 1, completedQuizzes: 0, passedChallenges: 0, moduleProgress: [] },
        }),
      });

      await useProgressStore.getState().mergeGuestProgress();

      expect(localStorageMock.removeItem).toHaveBeenCalledWith("guest_progress");
    });

    it("xatoda error set qiladi va localStorage saqlanadi", async () => {
      const guestUpdates = [
        { type: "lesson" as const, entityId: "l-1", status: "completed" as const, timestamp: "2024-01-01T00:00:00.000Z" },
      ];
      localStorageMock.setItem("guest_progress", JSON.stringify(guestUpdates));

      mockFetch.mockRejectedValueOnce(new Error("Network error"));

      await useProgressStore.getState().mergeGuestProgress();

      const state = useProgressStore.getState();
      expect(state.error).toBe("Guest progress ni sinxronlashda xatolik.");
      // localStorage tozalanmasligi kerak
      expect(localStorageMock.removeItem).not.toHaveBeenCalledWith("guest_progress");
    });
  });

  describe("clearError", () => {
    it("error ni null ga o'zgartiradi", () => {
      useProgressStore.setState({ error: "Biror xato" });
      useProgressStore.getState().clearError();
      expect(useProgressStore.getState().error).toBeNull();
    });
  });
});

describe("Guest progress localStorage helpers", () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  describe("saveGuestProgressUpdate", () => {
    it("yangi update ni localStorage ga saqlaydi (Requirement 5.8)", () => {
      saveGuestProgressUpdate({
        type: "lesson",
        entityId: "l-1",
        status: "completed",
        timestamp: "2024-01-01T00:00:00.000Z",
      });

      const stored = JSON.parse(localStorageMock.getItem("guest_progress")!);
      expect(stored).toHaveLength(1);
      expect(stored[0].entityId).toBe("l-1");
    });

    it("mavjud element bo'lsa yangilaydi (overwrite)", () => {
      saveGuestProgressUpdate({
        type: "lesson",
        entityId: "l-1",
        status: "completed",
        timestamp: "2024-01-01T00:00:00.000Z",
      });
      saveGuestProgressUpdate({
        type: "lesson",
        entityId: "l-1",
        status: "completed",
        timestamp: "2024-01-02T00:00:00.000Z",
      });

      const stored = JSON.parse(localStorageMock.getItem("guest_progress")!);
      expect(stored).toHaveLength(1);
      expect(stored[0].timestamp).toBe("2024-01-02T00:00:00.000Z");
    });
  });

  describe("getGuestProgress", () => {
    it("localStorage bo'sh bo'lsa bo'sh array qaytaradi", () => {
      expect(getGuestProgress()).toEqual([]);
    });

    it("saqlangan progress ni qaytaradi", () => {
      const updates = [
        { type: "lesson" as const, entityId: "l-1", status: "completed" as const, timestamp: "2024-01-01T00:00:00.000Z" },
      ];
      localStorageMock.setItem("guest_progress", JSON.stringify(updates));
      expect(getGuestProgress()).toEqual(updates);
    });
  });

  describe("clearGuestProgress", () => {
    it("localStorage dan guest_progress ni o'chiradi", () => {
      localStorageMock.setItem("guest_progress", "[]");
      clearGuestProgress();
      expect(localStorageMock.removeItem).toHaveBeenCalledWith("guest_progress");
    });
  });
});
