import { describe, it, expect } from "vitest";
import { calculateModuleCompletion, mergeGuestProgress } from "./progress";
import { ProgressUpdate } from "@/types/progress";

describe("calculateModuleCompletion", () => {
  it("to'g'ri foizni hisoblaydi", () => {
    expect(calculateModuleCompletion(5, 10)).toBe(50);
    expect(calculateModuleCompletion(3, 4)).toBe(75);
    expect(calculateModuleCompletion(7, 10)).toBe(70);
  });

  it("barcha darslar tugallangan bo'lsa 100 qaytaradi", () => {
    expect(calculateModuleCompletion(5, 5)).toBe(100);
    expect(calculateModuleCompletion(10, 10)).toBe(100);
  });

  it("hech biri tugallanmagan bo'lsa 0 qaytaradi", () => {
    expect(calculateModuleCompletion(0, 5)).toBe(0);
    expect(calculateModuleCompletion(0, 10)).toBe(0);
  });

  it("total = 0 bo'lsa 0 qaytaradi (Requirement 5.7)", () => {
    expect(calculateModuleCompletion(0, 0)).toBe(0);
    expect(calculateModuleCompletion(5, 0)).toBe(0);
  });

  it("natijani yaxlitlaydi (rounding)", () => {
    // 1/3 = 33.333... -> 33
    expect(calculateModuleCompletion(1, 3)).toBe(33);
    // 2/3 = 66.666... -> 67
    expect(calculateModuleCompletion(2, 3)).toBe(67);
    // 1/6 = 16.666... -> 17
    expect(calculateModuleCompletion(1, 6)).toBe(17);
  });

  it("butun son qaytaradi", () => {
    const result = calculateModuleCompletion(1, 3);
    expect(Number.isInteger(result)).toBe(true);
  });

  it("natija 0-100 oraliqda bo'ladi (clamped)", () => {
    expect(calculateModuleCompletion(15, 10)).toBe(100);
    expect(calculateModuleCompletion(-1, 10)).toBe(0);
  });
});

describe("mergeGuestProgress", () => {
  const makeUpdate = (
    type: ProgressUpdate["type"],
    entityId: string,
    status: ProgressUpdate["status"] = "completed",
    timestamp: string = "2024-01-15T10:00:00Z",
    score?: number
  ): ProgressUpdate => ({
    type,
    entityId,
    status,
    timestamp,
    ...(score !== undefined && { score }),
  });

  it("bo'sh session progress — persisted saqlanadi", () => {
    const persisted = [
      makeUpdate("lesson", "lesson-1"),
      makeUpdate("quiz", "quiz-1", "completed", "2024-01-15T10:00:00Z", 85),
    ];

    const result = mergeGuestProgress([], persisted);
    expect(result).toHaveLength(2);
    expect(result).toEqual(persisted);
  });

  it("bo'sh persisted progress — session saqlanadi", () => {
    const session = [
      makeUpdate("lesson", "lesson-1"),
      makeUpdate("challenge", "challenge-1", "passed"),
    ];

    const result = mergeGuestProgress(session, []);
    expect(result).toHaveLength(2);
    expect(result).toEqual(session);
  });

  it("ikkalasi ham bo'sh — bo'sh massiv qaytaradi", () => {
    const result = mergeGuestProgress([], []);
    expect(result).toHaveLength(0);
  });

  it("overlap mavjud — union sifatida birlashtiradi", () => {
    const session = [
      makeUpdate("lesson", "lesson-1", "completed", "2024-01-16T10:00:00Z"),
      makeUpdate("lesson", "lesson-3", "completed", "2024-01-16T12:00:00Z"),
    ];

    const persisted = [
      makeUpdate("lesson", "lesson-1", "completed", "2024-01-15T10:00:00Z"),
      makeUpdate("lesson", "lesson-2", "completed", "2024-01-15T11:00:00Z"),
    ];

    const result = mergeGuestProgress(session, persisted);

    // Union: lesson-1, lesson-2, lesson-3
    expect(result).toHaveLength(3);

    const ids = result.map((r) => r.entityId);
    expect(ids).toContain("lesson-1");
    expect(ids).toContain("lesson-2");
    expect(ids).toContain("lesson-3");
  });

  it("completed status har ikkala manbadan saqlanadi (Requirement 5.9)", () => {
    const session = [
      makeUpdate("lesson", "lesson-1", "completed", "2024-01-16T10:00:00Z"),
    ];

    const persisted = [
      makeUpdate("lesson", "lesson-1", "completed", "2024-01-14T10:00:00Z"),
    ];

    const result = mergeGuestProgress(session, persisted);
    expect(result).toHaveLength(1);
    expect(result[0].status).toBe("completed");
    // Eng yangi timestamp olinishi kerak
    expect(result[0].timestamp).toBe("2024-01-16T10:00:00Z");
  });

  it("quiz score merge — eng yuqori score saqlanadi", () => {
    const session = [
      makeUpdate("quiz", "quiz-1", "completed", "2024-01-16T10:00:00Z", 90),
    ];

    const persisted = [
      makeUpdate("quiz", "quiz-1", "completed", "2024-01-15T10:00:00Z", 75),
    ];

    const result = mergeGuestProgress(session, persisted);
    expect(result).toHaveLength(1);
    expect(result[0].score).toBe(90);
  });

  it("turli type lar alohida saqlanadi", () => {
    const session = [
      makeUpdate("lesson", "id-1", "completed", "2024-01-16T10:00:00Z"),
    ];

    const persisted = [
      makeUpdate("quiz", "id-1", "completed", "2024-01-15T10:00:00Z", 80),
    ];

    // type farq qilgani uchun ikkalasi ham saqlanadi
    const result = mergeGuestProgress(session, persisted);
    expect(result).toHaveLength(2);
  });
});
