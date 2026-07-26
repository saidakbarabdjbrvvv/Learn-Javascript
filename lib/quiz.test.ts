import { describe, it, expect } from "vitest";
import { calculateQuizScore, isAnswerCorrect } from "./quiz";

describe("calculateQuizScore", () => {
  it("to'g'ri foizni hisoblaydi", () => {
    expect(calculateQuizScore(7, 10)).toBe(70);
    expect(calculateQuizScore(3, 4)).toBe(75);
    expect(calculateQuizScore(1, 2)).toBe(50);
  });

  it("barcha javoblar to'g'ri bo'lsa 100 qaytaradi", () => {
    expect(calculateQuizScore(5, 5)).toBe(100);
    expect(calculateQuizScore(10, 10)).toBe(100);
  });

  it("hech biri to'g'ri bo'lmasa 0 qaytaradi", () => {
    expect(calculateQuizScore(0, 5)).toBe(0);
    expect(calculateQuizScore(0, 10)).toBe(0);
  });

  it("totalQuestions = 0 bo'lsa 0 qaytaradi", () => {
    expect(calculateQuizScore(0, 0)).toBe(0);
    expect(calculateQuizScore(5, 0)).toBe(0);
  });

  it("natijani yaxlitlaydi (rounding)", () => {
    // 1/3 = 33.333... -> 33
    expect(calculateQuizScore(1, 3)).toBe(33);
    // 2/3 = 66.666... -> 67
    expect(calculateQuizScore(2, 3)).toBe(67);
    // 1/6 = 16.666... -> 17
    expect(calculateQuizScore(1, 6)).toBe(17);
    // 5/6 = 83.333... -> 83
    expect(calculateQuizScore(5, 6)).toBe(83);
  });

  it("natija har doim 0-100 oraliqda bo'ladi (clamped)", () => {
    // correctAnswers > totalQuestions holatida ham 100 dan oshmaydi
    expect(calculateQuizScore(15, 10)).toBe(100);
    // Manfiy qiymatlar ham 0 dan past bo'lmaydi
    expect(calculateQuizScore(-1, 10)).toBe(0);
  });

  it("butun son qaytaradi", () => {
    const result = calculateQuizScore(1, 3);
    expect(Number.isInteger(result)).toBe(true);

    const result2 = calculateQuizScore(2, 7);
    expect(Number.isInteger(result2)).toBe(true);
  });
});

describe("isAnswerCorrect", () => {
  it("to'g'ri javob tanlanganda true qaytaradi", () => {
    expect(isAnswerCorrect("option-1", "option-1")).toBe(true);
    expect(isAnswerCorrect("abc-123", "abc-123")).toBe(true);
  });

  it("noto'g'ri javob tanlanganda false qaytaradi", () => {
    expect(isAnswerCorrect("option-1", "option-2")).toBe(false);
    expect(isAnswerCorrect("abc", "xyz")).toBe(false);
  });

  it("bo'sh stringlarni to'g'ri taqqoslaydi", () => {
    expect(isAnswerCorrect("", "")).toBe(true);
    expect(isAnswerCorrect("", "option-1")).toBe(false);
    expect(isAnswerCorrect("option-1", "")).toBe(false);
  });
});
