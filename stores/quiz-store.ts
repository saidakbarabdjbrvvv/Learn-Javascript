import { create } from "zustand";
import type { Quiz, QuizQuestion, QuizResult } from "@/types/quiz";

interface QuizStore {
  currentQuiz: Quiz | null;
  currentQuestionIndex: number;
  answers: Map<string, string>; // questionId -> selectedOptionId
  result: QuizResult | null;
  isSubmitting: boolean;
  isLoading: boolean;
  error: string | null;

  loadQuiz: (quizId: string) => Promise<void>;
  selectAnswer: (questionId: string, optionId: string) => void;
  submitAnswer: () => boolean;
  nextQuestion: () => void;
  previousQuestion: () => void;
  submitQuiz: () => Promise<void>;
  resetQuiz: () => void;
  getCurrentQuestion: () => QuizQuestion | null;
}

export const useQuizStore = create<QuizStore>((set, get) => ({
  currentQuiz: null,
  currentQuestionIndex: 0,
  answers: new Map<string, string>(),
  result: null,
  isSubmitting: false,
  isLoading: false,
  error: null,

  /**
   * Fetch quiz data from API.
   * Validates: Requirement 4.1
   */
  loadQuiz: async (quizId: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`/api/quizzes/${quizId}`);
      const data = await response.json();

      if (!data.success) {
        set({ isLoading: false, error: data.error.message });
        return;
      }

      set({
        currentQuiz: data.data,
        currentQuestionIndex: 0,
        answers: new Map<string, string>(),
        result: null,
        isLoading: false,
        error: null,
      });
    } catch {
      set({ isLoading: false, error: "Viktorinani yuklashda xatolik. Qayta urinib ko'ring." });
    }
  },

  /**
   * Record an answer for a question.
   * Validates: Requirement 4.1
   */
  selectAnswer: (questionId: string, optionId: string) => {
    const { answers } = get();
    const newAnswers = new Map(answers);
    newAnswers.set(questionId, optionId);
    set({ answers: newAnswers });
  },

  /**
   * Submit answer for the current question.
   * Returns true if answer was submitted, false if no answer selected.
   * Validates: Requirement 4.8
   */
  submitAnswer: (): boolean => {
    const { currentQuiz, currentQuestionIndex, answers } = get();
    if (!currentQuiz) return false;

    const currentQuestion = currentQuiz.questions[currentQuestionIndex];
    if (!currentQuestion) return false;

    if (!answers.has(currentQuestion.id)) {
      set({ error: "Javob variantini tanlang." });
      return false;
    }

    set({ error: null });
    return true;
  },

  /**
   * Advance to next question.
   * Validates: Requirement 4.1
   */
  nextQuestion: () => {
    const { currentQuiz, currentQuestionIndex } = get();
    if (!currentQuiz) return;

    const maxIndex = currentQuiz.questions.length - 1;
    if (currentQuestionIndex < maxIndex) {
      set({ currentQuestionIndex: currentQuestionIndex + 1 });
    }
  },

  /**
   * Go back to previous question.
   * Validates: Requirement 4.1
   */
  previousQuestion: () => {
    const { currentQuestionIndex } = get();
    if (currentQuestionIndex > 0) {
      set({ currentQuestionIndex: currentQuestionIndex - 1 });
    }
  },

  /**
   * Submit all answers to API and get result.
   * Validates: Requirements 4.1, 4.6
   */
  submitQuiz: async () => {
    const { currentQuiz, answers } = get();
    if (!currentQuiz) return;

    set({ isSubmitting: true, error: null });
    try {
      const answersArray = Array.from(answers.entries()).map(
        ([questionId, selectedOptionId]) => ({
          questionId,
          selectedOptionId,
        })
      );

      const response = await fetch(`/api/quizzes/${currentQuiz.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizId: currentQuiz.id,
          answers: answersArray,
        }),
      });
      const data = await response.json();

      if (!data.success) {
        set({ isSubmitting: false, error: data.error.message });
        return;
      }

      set({ result: data.data, isSubmitting: false, error: null });
    } catch {
      set({ isSubmitting: false, error: "Javoblarni yuborishda xatolik. Qayta urinib ko'ring." });
    }
  },

  /**
   * Clear all quiz state — discard in-progress answers.
   * Validates: Requirement 4.6
   */
  resetQuiz: () => {
    set({
      currentQuiz: null,
      currentQuestionIndex: 0,
      answers: new Map<string, string>(),
      result: null,
      isSubmitting: false,
      isLoading: false,
      error: null,
    });
  },

  /**
   * Selector/getter for the current question based on currentQuestionIndex.
   * Validates: Requirement 4.1
   */
  getCurrentQuestion: (): QuizQuestion | null => {
    const { currentQuiz, currentQuestionIndex } = get();
    if (!currentQuiz || currentQuiz.questions.length === 0) return null;
    return currentQuiz.questions[currentQuestionIndex] ?? null;
  },
}));
