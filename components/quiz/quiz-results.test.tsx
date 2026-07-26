/**
 * QuizResults component unit tests
 * Validates: Requirements 4.4, 4.5
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { QuizResults } from "./quiz-results";
import type { QuizResult, QuizQuestion } from "@/types/quiz";

// Mock framer-motion
vi.mock("framer-motion", () => ({
  motion: {
    div: ({
      children,
      className,
      ...props
    }: React.HTMLAttributes<HTMLDivElement> & { children: React.ReactNode }) => (
      <div className={className} {...props}>
        {children}
      </div>
    ),
  },
}));

// Mock AnimatedContainer
vi.mock("@/components/shared/animated-container", () => ({
  AnimatedContainer: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={className}>{children}</div>
  ),
}));

const mockQuestions: QuizQuestion[] = [
  {
    id: "q-1",
    text: "JavaScript qaysi yilda yaratilgan?",
    options: [
      { id: "opt-1a", text: "1995", isCorrect: true },
      { id: "opt-1b", text: "2000", isCorrect: false },
      { id: "opt-1c", text: "1990", isCorrect: false },
    ],
    orderIndex: 1,
  },
  {
    id: "q-2",
    text: "typeof null nima qaytaradi?",
    options: [
      { id: "opt-2a", text: "null", isCorrect: false },
      { id: "opt-2b", text: "object", isCorrect: true },
      { id: "opt-2c", text: "undefined", isCorrect: false },
    ],
    orderIndex: 2,
  },
  {
    id: "q-3",
    text: "Qaysi biri loop emas?",
    options: [
      { id: "opt-3a", text: "for", isCorrect: false },
      { id: "opt-3b", text: "while", isCorrect: false },
      { id: "opt-3c", text: "if", isCorrect: true },
    ],
    orderIndex: 3,
  },
];

const mockResultAllCorrect: QuizResult = {
  score: 100,
  totalQuestions: 3,
  correctAnswers: 3,
  questionResults: [
    { questionId: "q-1", isCorrect: true, correctOptionId: "opt-1a", selectedOptionId: "opt-1a" },
    { questionId: "q-2", isCorrect: true, correctOptionId: "opt-2b", selectedOptionId: "opt-2b" },
    { questionId: "q-3", isCorrect: true, correctOptionId: "opt-3c", selectedOptionId: "opt-3c" },
  ],
};

const mockResultPartial: QuizResult = {
  score: 67,
  totalQuestions: 3,
  correctAnswers: 2,
  questionResults: [
    { questionId: "q-1", isCorrect: true, correctOptionId: "opt-1a", selectedOptionId: "opt-1a" },
    { questionId: "q-2", isCorrect: false, correctOptionId: "opt-2b", selectedOptionId: "opt-2a" },
    { questionId: "q-3", isCorrect: true, correctOptionId: "opt-3c", selectedOptionId: "opt-3c" },
  ],
};

const mockResultZero: QuizResult = {
  score: 0,
  totalQuestions: 3,
  correctAnswers: 0,
  questionResults: [
    { questionId: "q-1", isCorrect: false, correctOptionId: "opt-1a", selectedOptionId: "opt-1b" },
    { questionId: "q-2", isCorrect: false, correctOptionId: "opt-2b", selectedOptionId: "opt-2a" },
    { questionId: "q-3", isCorrect: false, correctOptionId: "opt-3c", selectedOptionId: "opt-3a" },
  ],
};

const mockAnswers = new Map<string, string>([
  ["q-1", "opt-1a"],
  ["q-2", "opt-2a"],
  ["q-3", "opt-3c"],
]);

describe("QuizResults", () => {
  it("displays score as percentage 0-100 (Requirement 4.4)", () => {
    render(
      <QuizResults
        result={mockResultAllCorrect}
        questions={mockQuestions}
        answers={mockAnswers}
      />
    );

    expect(screen.getByText("100%")).toBeTruthy();
  });

  it("displays 0% score correctly (Requirement 4.4)", () => {
    render(
      <QuizResults
        result={mockResultZero}
        questions={mockQuestions}
        answers={mockAnswers}
      />
    );

    expect(screen.getByText("0%")).toBeTruthy();
  });

  it("displays partial score correctly (Requirement 4.4)", () => {
    render(
      <QuizResults
        result={mockResultPartial}
        questions={mockQuestions}
        answers={mockAnswers}
      />
    );

    expect(screen.getByText("67%")).toBeTruthy();
  });

  it("displays correct/total answers count", () => {
    render(
      <QuizResults
        result={mockResultPartial}
        questions={mockQuestions}
        answers={mockAnswers}
      />
    );

    expect(screen.getByText("2 / 3 to'g'ri javob")).toBeTruthy();
  });

  it("shows per-question results (Requirement 4.5)", () => {
    render(
      <QuizResults
        result={mockResultPartial}
        questions={mockQuestions}
        answers={mockAnswers}
      />
    );

    // Shows question texts
    expect(screen.getByText(/JavaScript qaysi yilda yaratilgan/)).toBeTruthy();
    expect(screen.getByText(/typeof null nima qaytaradi/)).toBeTruthy();
    expect(screen.getByText(/Qaysi biri loop emas/)).toBeTruthy();
  });

  it("shows correct answer for incorrect questions (Requirement 4.5)", () => {
    render(
      <QuizResults
        result={mockResultPartial}
        questions={mockQuestions}
        answers={mockAnswers}
      />
    );

    // For the incorrect question (q-2), should show user's answer and correct answer
    expect(screen.getByText(/Sizning javobingiz: null/)).toBeTruthy();
    expect(screen.getByText(/To'g'ri javob: object/)).toBeTruthy();
  });

  it("renders retake button when onRetake is provided", () => {
    const onRetake = vi.fn();
    render(
      <QuizResults
        result={mockResultAllCorrect}
        questions={mockQuestions}
        answers={mockAnswers}
        onRetake={onRetake}
      />
    );

    const retakeButton = screen.getByText("Qayta ishlash");
    expect(retakeButton).toBeTruthy();
    fireEvent.click(retakeButton);
    expect(onRetake).toHaveBeenCalled();
  });

  it("renders back button when onBack is provided", () => {
    const onBack = vi.fn();
    render(
      <QuizResults
        result={mockResultAllCorrect}
        questions={mockQuestions}
        answers={mockAnswers}
        onBack={onBack}
      />
    );

    const backButton = screen.getByText("Darsga qaytish");
    expect(backButton).toBeTruthy();
    fireEvent.click(backButton);
    expect(onBack).toHaveBeenCalled();
  });

  it("does not render retake button when onRetake is not provided", () => {
    render(
      <QuizResults
        result={mockResultAllCorrect}
        questions={mockQuestions}
        answers={mockAnswers}
      />
    );

    expect(screen.queryByText("Qayta ishlash")).toBeNull();
  });
});
