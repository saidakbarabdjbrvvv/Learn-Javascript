/**
 * Quiz Store unit tests
 * Validates: Requirements 4.1, 4.6, 9.3
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import { useQuizStore } from "./quiz-store";
import type { Quiz } from "@/types/quiz";

const mockQuiz: Quiz = {
  id: "quiz-1",
  title: "JavaScript Basics Quiz",
  lessonId: "lesson-1",
  questions: [
    {
      id: "q1",
      text: "What is JavaScript?",
      options: [
        { id: "o1", text: "A programming language", isCorrect: true },
        { id: "o2", text: "A markup language", isCorrect: false },
      ],
      orderIndex: 1,
    },
    {
      id: "q2",
      text: "What is a variable?",
      options: [
        { id: "o3", text: "A data container", isCorrect: true },
        { id: "o4", text: "A function", isCorrect: false },
        { id: "o5", text: "A loop", isCorrect: false },
      ],
      orderIndex: 2,
    },
    {
      id: "q3",
      text: "What is const?",
      options: [
        { id: "o6", text: "A constant declaration", isCorrect: true },
        { id: "o7", text: "A variable declaration", isCorrect: false },
      ],
      orderIndex: 3,
    },
  ],
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
};

describe("useQuizStore", () => {
  beforeEach(() => {
    // Reset store state before each test
    useQuizStore.setState({
      currentQuiz: null,
      currentQuestionIndex: 0,
      answers: new Map<string, string>(),
      result: null,
      isSubmitting: false,
      isLoading: false,
      error: null,
    });
    vi.restoreAllMocks();
  });

  describe("initial state", () => {
    it("boshlang'ich holat to'g'ri bo'lishi kerak", () => {
      const state = useQuizStore.getState();
      expect(state.currentQuiz).toBeNull();
      expect(state.currentQuestionIndex).toBe(0);
      expect(state.answers).toBeInstanceOf(Map);
      expect(state.answers.size).toBe(0);
      expect(state.result).toBeNull();
      expect(state.isSubmitting).toBe(false);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });
  });

  describe("loadQuiz", () => {
    it("muvaffaqiyatli quiz yuklanadi (Requirement 4.1)", async () => {
      vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
        json: async () => ({ success: true, data: mockQuiz }),
      } as Response);

      await useQuizStore.getState().loadQuiz("quiz-1");

      const state = useQuizStore.getState();
      expect(state.currentQuiz).toEqual(mockQuiz);
      expect(state.currentQuestionIndex).toBe(0);
      expect(state.answers.size).toBe(0);
      expect(state.result).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });

    it("yuklash paytida isLoading true bo'ladi", async () => {
      let resolvePromise: (value: unknown) => void;
      const promise = new Promise((resolve) => {
        resolvePromise = resolve;
      });

      vi.spyOn(globalThis, "fetch").mockReturnValueOnce(
        promise.then(() => ({
          json: async () => ({ success: true, data: mockQuiz }),
        })) as Promise<Response>
      );

      const loadPromise = useQuizStore.getState().loadQuiz("quiz-1");
      expect(useQuizStore.getState().isLoading).toBe(true);

      resolvePromise!(undefined);
      await loadPromise;
      expect(useQuizStore.getState().isLoading).toBe(false);
    });

    it("API xatosida error ni o'rnatadi", async () => {
      vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
        json: async () => ({
          success: false,
          error: { code: "NOT_FOUND", message: "Viktorina topilmadi" },
        }),
      } as Response);

      await useQuizStore.getState().loadQuiz("non-existent");

      const state = useQuizStore.getState();
      expect(state.currentQuiz).toBeNull();
      expect(state.error).toBe("Viktorina topilmadi");
      expect(state.isLoading).toBe(false);
    });

    it("tarmoq xatosida error xabarini o'rnatadi", async () => {
      vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(
        new Error("Network error")
      );

      await useQuizStore.getState().loadQuiz("quiz-1");

      const state = useQuizStore.getState();
      expect(state.error).toBe(
        "Viktorinani yuklashda xatolik. Qayta urinib ko'ring."
      );
      expect(state.isLoading).toBe(false);
    });

    it("yuklashda oldingi answers va result tozalanadi", async () => {
      // Set up state with prior quiz data
      useQuizStore.setState({
        answers: new Map([["q1", "o1"]]),
        result: {
          score: 80,
          totalQuestions: 5,
          correctAnswers: 4,
          questionResults: [],
        },
        currentQuestionIndex: 2,
      });

      vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
        json: async () => ({ success: true, data: mockQuiz }),
      } as Response);

      await useQuizStore.getState().loadQuiz("quiz-1");

      const state = useQuizStore.getState();
      expect(state.answers.size).toBe(0);
      expect(state.result).toBeNull();
      expect(state.currentQuestionIndex).toBe(0);
    });
  });

  describe("selectAnswer", () => {
    it("javobni saqlaydi (Requirement 4.1)", () => {
      useQuizStore.getState().selectAnswer("q1", "o1");

      const state = useQuizStore.getState();
      expect(state.answers.get("q1")).toBe("o1");
    });

    it("bir nechta savolga javob beradi", () => {
      useQuizStore.getState().selectAnswer("q1", "o1");
      useQuizStore.getState().selectAnswer("q2", "o3");

      const state = useQuizStore.getState();
      expect(state.answers.size).toBe(2);
      expect(state.answers.get("q1")).toBe("o1");
      expect(state.answers.get("q2")).toBe("o3");
    });

    it("javobni o'zgartirish mumkin", () => {
      useQuizStore.getState().selectAnswer("q1", "o1");
      useQuizStore.getState().selectAnswer("q1", "o2");

      expect(useQuizStore.getState().answers.get("q1")).toBe("o2");
    });
  });

  describe("nextQuestion", () => {
    beforeEach(() => {
      useQuizStore.setState({ currentQuiz: mockQuiz, currentQuestionIndex: 0 });
    });

    it("keyingi savolga o'tadi", () => {
      useQuizStore.getState().nextQuestion();
      expect(useQuizStore.getState().currentQuestionIndex).toBe(1);
    });

    it("oxirgi savoldan keyin o'tmaydi", () => {
      useQuizStore.setState({ currentQuestionIndex: 2 });
      useQuizStore.getState().nextQuestion();
      expect(useQuizStore.getState().currentQuestionIndex).toBe(2);
    });

    it("quiz null bo'lganda hech narsa qilmaydi", () => {
      useQuizStore.setState({ currentQuiz: null, currentQuestionIndex: 0 });
      useQuizStore.getState().nextQuestion();
      expect(useQuizStore.getState().currentQuestionIndex).toBe(0);
    });
  });

  describe("previousQuestion", () => {
    beforeEach(() => {
      useQuizStore.setState({ currentQuiz: mockQuiz, currentQuestionIndex: 2 });
    });

    it("oldingi savolga qaytadi", () => {
      useQuizStore.getState().previousQuestion();
      expect(useQuizStore.getState().currentQuestionIndex).toBe(1);
    });

    it("birinchi savoldan oldinga o'tmaydi", () => {
      useQuizStore.setState({ currentQuestionIndex: 0 });
      useQuizStore.getState().previousQuestion();
      expect(useQuizStore.getState().currentQuestionIndex).toBe(0);
    });
  });

  describe("submitQuiz", () => {
    const mockResult = {
      score: 67,
      totalQuestions: 3,
      correctAnswers: 2,
      questionResults: [
        {
          questionId: "q1",
          isCorrect: true,
          correctOptionId: "o1",
          selectedOptionId: "o1",
        },
        {
          questionId: "q2",
          isCorrect: true,
          correctOptionId: "o3",
          selectedOptionId: "o3",
        },
        {
          questionId: "q3",
          isCorrect: false,
          correctOptionId: "o6",
          selectedOptionId: "o7",
        },
      ],
    };

    beforeEach(() => {
      useQuizStore.setState({
        currentQuiz: mockQuiz,
        answers: new Map([
          ["q1", "o1"],
          ["q2", "o3"],
          ["q3", "o7"],
        ]),
      });
    });

    it("muvaffaqiyatli natijani saqlaydi", async () => {
      vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
        json: async () => ({ success: true, data: mockResult }),
      } as Response);

      await useQuizStore.getState().submitQuiz();

      const state = useQuizStore.getState();
      expect(state.result).toEqual(mockResult);
      expect(state.isSubmitting).toBe(false);
      expect(state.error).toBeNull();
    });

    it("yuborish paytida isSubmitting true bo'ladi", async () => {
      let resolvePromise: (value: unknown) => void;
      const promise = new Promise((resolve) => {
        resolvePromise = resolve;
      });

      vi.spyOn(globalThis, "fetch").mockReturnValueOnce(
        promise.then(() => ({
          json: async () => ({ success: true, data: mockResult }),
        })) as Promise<Response>
      );

      const submitPromise = useQuizStore.getState().submitQuiz();
      expect(useQuizStore.getState().isSubmitting).toBe(true);

      resolvePromise!(undefined);
      await submitPromise;
      expect(useQuizStore.getState().isSubmitting).toBe(false);
    });

    it("API xatosida error ni o'rnatadi", async () => {
      vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
        json: async () => ({
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Barcha savollarga javob bering",
          },
        }),
      } as Response);

      await useQuizStore.getState().submitQuiz();

      const state = useQuizStore.getState();
      expect(state.result).toBeNull();
      expect(state.error).toBe("Barcha savollarga javob bering");
      expect(state.isSubmitting).toBe(false);
    });

    it("tarmoq xatosida error xabarini o'rnatadi", async () => {
      vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(
        new Error("Network error")
      );

      await useQuizStore.getState().submitQuiz();

      const state = useQuizStore.getState();
      expect(state.error).toBe(
        "Javoblarni yuborishda xatolik. Qayta urinib ko'ring."
      );
      expect(state.isSubmitting).toBe(false);
    });

    it("quiz null bo'lganda hech narsa qilmaydi", async () => {
      useQuizStore.setState({ currentQuiz: null });

      await useQuizStore.getState().submitQuiz();

      expect(useQuizStore.getState().isSubmitting).toBe(false);
    });

    it("to'g'ri format bilan API ga so'rov yuboradi", async () => {
      const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
        json: async () => ({ success: true, data: mockResult }),
      } as Response);

      await useQuizStore.getState().submitQuiz();

      expect(fetchSpy).toHaveBeenCalledWith("/api/quizzes/quiz-1/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizId: "quiz-1",
          answers: [
            { questionId: "q1", selectedOptionId: "o1" },
            { questionId: "q2", selectedOptionId: "o3" },
            { questionId: "q3", selectedOptionId: "o7" },
          ],
        }),
      });
    });
  });

  describe("resetQuiz", () => {
    it("barcha holatni tozalaydi (Requirement 4.6)", () => {
      useQuizStore.setState({
        currentQuiz: mockQuiz,
        currentQuestionIndex: 2,
        answers: new Map([
          ["q1", "o1"],
          ["q2", "o3"],
        ]),
        result: {
          score: 100,
          totalQuestions: 2,
          correctAnswers: 2,
          questionResults: [],
        },
        isSubmitting: true,
        isLoading: true,
        error: "Some error",
      });

      useQuizStore.getState().resetQuiz();

      const state = useQuizStore.getState();
      expect(state.currentQuiz).toBeNull();
      expect(state.currentQuestionIndex).toBe(0);
      expect(state.answers.size).toBe(0);
      expect(state.result).toBeNull();
      expect(state.isSubmitting).toBe(false);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });
  });

  describe("submitAnswer", () => {
    beforeEach(() => {
      useQuizStore.setState({ currentQuiz: mockQuiz, currentQuestionIndex: 0 });
    });

    it("javob tanlangan bo'lsa true qaytaradi (Requirement 4.8)", () => {
      useQuizStore.getState().selectAnswer("q1", "o1");

      const result = useQuizStore.getState().submitAnswer();
      expect(result).toBe(true);
      expect(useQuizStore.getState().error).toBeNull();
    });

    it("javob tanlanmagan bo'lsa false qaytaradi va xato xabarini o'rnatadi (Requirement 4.8)", () => {
      const result = useQuizStore.getState().submitAnswer();
      expect(result).toBe(false);
      expect(useQuizStore.getState().error).toBe("Javob variantini tanlang.");
    });

    it("quiz null bo'lganda false qaytaradi", () => {
      useQuizStore.setState({ currentQuiz: null });

      const result = useQuizStore.getState().submitAnswer();
      expect(result).toBe(false);
    });

    it("muvaffaqiyatli submit dan keyin error ni tozalaydi", () => {
      useQuizStore.setState({ error: "Oldingi xato" });
      useQuizStore.getState().selectAnswer("q1", "o1");

      const result = useQuizStore.getState().submitAnswer();
      expect(result).toBe(true);
      expect(useQuizStore.getState().error).toBeNull();
    });
  });

  describe("getCurrentQuestion", () => {
    it("joriy savolni qaytaradi (Requirement 4.1)", () => {
      useQuizStore.setState({ currentQuiz: mockQuiz, currentQuestionIndex: 0 });

      const question = useQuizStore.getState().getCurrentQuestion();
      expect(question).toEqual(mockQuiz.questions[0]);
    });

    it("ikkinchi savolni qaytaradi", () => {
      useQuizStore.setState({ currentQuiz: mockQuiz, currentQuestionIndex: 1 });

      const question = useQuizStore.getState().getCurrentQuestion();
      expect(question).toEqual(mockQuiz.questions[1]);
    });

    it("quiz null bo'lganda null qaytaradi", () => {
      useQuizStore.setState({ currentQuiz: null });

      const question = useQuizStore.getState().getCurrentQuestion();
      expect(question).toBeNull();
    });

    it("noto'g'ri index bo'lganda null qaytaradi", () => {
      useQuizStore.setState({
        currentQuiz: mockQuiz,
        currentQuestionIndex: 99,
      });

      const question = useQuizStore.getState().getCurrentQuestion();
      expect(question).toBeNull();
    });
  });
});
