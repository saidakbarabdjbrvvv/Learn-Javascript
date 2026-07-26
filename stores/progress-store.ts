/**
 * Progress Zustand Store
 * Foydalanuvchi o'quv progressini boshqarish uchun store
 * Validates: Requirements 5.1, 5.4, 5.8, 5.9, 9.3
 */

import { create } from "zustand";
import type { UserProgress, ProgressUpdate } from "@/types/progress";

const GUEST_PROGRESS_KEY = "guest_progress";
const MAX_RETRIES = 3;
const BACKOFF_MS = [1000, 2000, 4000];

interface ProgressStore {
  progress: UserProgress | null;
  pendingUpdates: ProgressUpdate[];
  isLoading: boolean;
  error: string | null;

  fetchProgress: () => Promise<void>;
  markLessonComplete: (lessonId: string) => Promise<void>;
  submitQuizScore: (quizId: string, score: number) => Promise<void>;
  markChallengePassed: (challengeId: string) => Promise<void>;
  syncPendingUpdates: () => Promise<void>;
  mergeGuestProgress: () => Promise<void>;
  clearError: () => void;
}

/**
 * Guest progress ni localStorage dan o'qish
 */
function getGuestProgress(): ProgressUpdate[] {
  try {
    const stored = localStorage.getItem(GUEST_PROGRESS_KEY);
    if (!stored) return [];
    return JSON.parse(stored) as ProgressUpdate[];
  } catch {
    return [];
  }
}

/**
 * Guest progress ni localStorage ga saqlash
 */
function saveGuestProgress(updates: ProgressUpdate[]): void {
  try {
    localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(updates));
  } catch {
    // localStorage to'la yoki mavjud emas — ignore
  }
}

/**
 * Guest progress ni localStorage dan o'chirish
 */
function clearGuestProgress(): void {
  try {
    localStorage.removeItem(GUEST_PROGRESS_KEY);
  } catch {
    // ignore
  }
}

/**
 * Exponential backoff bilan retry qilish
 * Max 3 retries: 1s, 2s, 4s
 */
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  retries: number = MAX_RETRIES
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt < retries - 1) {
        await new Promise((resolve) => setTimeout(resolve, BACKOFF_MS[attempt]));
      }
    }
  }

  throw lastError;
}

export const useProgressStore = create<ProgressStore>((set, get) => ({
  progress: null,
  pendingUpdates: [],
  isLoading: false,
  error: null,

  /**
   * Serverdan foydalanuvchi progressini olish
   * GET /api/progress
   */
  fetchProgress: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch("/api/progress");
      const data = await response.json();

      if (!data.success) {
        set({ isLoading: false, error: data.error.message });
        return;
      }

      set({ progress: data.data, isLoading: false, error: null });
    } catch {
      set({ isLoading: false, error: "Progress yuklashda xatolik yuz berdi." });
    }
  },

  /**
   * Darsni tugallandi deb belgilash (optimistic update)
   * POST /api/progress {type:"lesson", entityId, status:"completed"}
   * Validates: Requirement 5.1
   */
  markLessonComplete: async (lessonId: string) => {
    const { progress } = get();
    const update: ProgressUpdate = {
      type: "lesson",
      entityId: lessonId,
      status: "completed",
      timestamp: new Date().toISOString(),
    };

    // Optimistic update — darhol local state yangilash
    if (progress) {
      set({
        progress: {
          ...progress,
          completedLessons: progress.completedLessons + 1,
        },
      });
    }

    try {
      const response = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(update),
      });
      const data = await response.json();

      if (!data.success) {
        // API xatosi — pendingUpdates ga qo'shish
        set((state) => ({
          pendingUpdates: [...state.pendingUpdates, update],
          error: "Progress saqlanmadi. Keyinroq qayta uriniladi.",
        }));
        return;
      }
    } catch {
      // Network xatosi — pendingUpdates ga qo'shish (Requirement 5.4)
      set((state) => ({
        pendingUpdates: [...state.pendingUpdates, update],
        error: "Progress saqlanmadi. Keyinroq qayta uriniladi.",
      }));
    }
  },

  /**
   * Quiz balini saqlash
   * POST /api/progress {type:"quiz", entityId, status:"completed", score}
   * Validates: Requirement 5.2
   */
  submitQuizScore: async (quizId: string, score: number) => {
    const { progress } = get();
    const update: ProgressUpdate = {
      type: "quiz",
      entityId: quizId,
      status: "completed",
      score,
      timestamp: new Date().toISOString(),
    };

    // Optimistic update
    if (progress) {
      set({
        progress: {
          ...progress,
          completedQuizzes: progress.completedQuizzes + 1,
        },
      });
    }

    try {
      const response = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(update),
      });
      const data = await response.json();

      if (!data.success) {
        set((state) => ({
          pendingUpdates: [...state.pendingUpdates, update],
          error: "Quiz natijasi saqlanmadi. Keyinroq qayta uriniladi.",
        }));
        return;
      }
    } catch {
      set((state) => ({
        pendingUpdates: [...state.pendingUpdates, update],
        error: "Quiz natijasi saqlanmadi. Keyinroq qayta uriniladi.",
      }));
    }
  },

  /**
   * Challenge ni muvaffaqiyatli bajarildi deb belgilash
   * POST /api/progress {type:"challenge", entityId, status:"passed"}
   * Validates: Requirement 5.3
   */
  markChallengePassed: async (challengeId: string) => {
    const { progress } = get();
    const update: ProgressUpdate = {
      type: "challenge",
      entityId: challengeId,
      status: "passed",
      timestamp: new Date().toISOString(),
    };

    // Optimistic update
    if (progress) {
      set({
        progress: {
          ...progress,
          passedChallenges: progress.passedChallenges + 1,
        },
      });
    }

    try {
      const response = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(update),
      });
      const data = await response.json();

      if (!data.success) {
        set((state) => ({
          pendingUpdates: [...state.pendingUpdates, update],
          error: "Challenge natijasi saqlanmadi. Keyinroq qayta uriniladi.",
        }));
        return;
      }
    } catch {
      set((state) => ({
        pendingUpdates: [...state.pendingUpdates, update],
        error: "Challenge natijasi saqlanmadi. Keyinroq qayta uriniladi.",
      }));
    }
  },

  /**
   * Pending updates ni retry bilan serverga yuborish
   * Exponential backoff: 1s, 2s, 4s — max 3 retries
   * Validates: Requirement 5.4
   */
  syncPendingUpdates: async () => {
    const { pendingUpdates } = get();
    if (pendingUpdates.length === 0) return;

    const remainingUpdates: ProgressUpdate[] = [];

    for (const update of pendingUpdates) {
      try {
        await retryWithBackoff(async () => {
          const response = await fetch("/api/progress", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(update),
          });
          const data = await response.json();

          if (!data.success) {
            throw new Error(data.error.message);
          }
        });
      } catch {
        // 3 ta retry dan keyin ham muvaffaqiyatsiz — qaytadan qo'shish
        remainingUpdates.push(update);
      }
    }

    set({
      pendingUpdates: remainingUpdates,
      error:
        remainingUpdates.length > 0
          ? "Ba'zi yangilanishlarni saqlashda xatolik. Keyinroq qayta uriniladi."
          : null,
    });
  },

  /**
   * Guest progress ni serverga merge qilish
   * POST /api/progress/sync bilan localStorage dagi guest progress yuboriladi
   * Muvaffaqiyatli bo'lsa localStorage tozalanadi
   * Validates: Requirement 5.9
   */
  mergeGuestProgress: async () => {
    const guestProgress = getGuestProgress();
    if (guestProgress.length === 0) return;

    set({ isLoading: true, error: null });

    try {
      const response = await fetch("/api/progress/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates: guestProgress }),
      });
      const data = await response.json();

      if (!data.success) {
        set({ isLoading: false, error: data.error.message });
        return;
      }

      // Muvaffaqiyatli — localStorage tozalash va yangi progress olish
      clearGuestProgress();
      set({ progress: data.data, isLoading: false, error: null });
    } catch {
      set({
        isLoading: false,
        error: "Guest progress ni sinxronlashda xatolik.",
      });
    }
  },

  clearError: () => set({ error: null }),
}));

/**
 * Guest foydalanuvchi uchun progress ni localStorage ga saqlash helper
 * Validates: Requirement 5.8
 */
export function saveGuestProgressUpdate(update: ProgressUpdate): void {
  const existing = getGuestProgress();
  const key = `${update.type}:${update.entityId}`;

  // Mavjud bo'lsa yangilash, bo'lmasa qo'shish
  const index = existing.findIndex(
    (item) => `${item.type}:${item.entityId}` === key
  );

  if (index >= 0) {
    existing[index] = update;
  } else {
    existing.push(update);
  }

  saveGuestProgress(existing);
}

/**
 * Guest progress ni olish uchun export
 */
export { getGuestProgress, clearGuestProgress };
