/**
 * QuizQuestion component unit tests
 * Validates: Requirements 4.1, 4.2, 4.8
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QuizQuestion } from "./quiz-question";
import type { QuizQuestion as QuizQuestionType } from "@/types/quiz";

// Mock framer-motion to avoid animation complexities in tests
vi.mock("framer-motion", () => ({
  motion: {
    button: ({
      children,
      className,
      ...props
    }: React.ButtonHTMLAttributes<HTMLButtonElement> & { children: React.ReactNode }) => (
      <button className={className} {...props}>
        {children}
      </button>
    ),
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

const mockQuestion: QuizQuestionType = {
  id: "q-1",
  text: "JavaScript dasturlash tilida qaysi kalit so'z o'zgaruvchi e'lon qilish uchun ishlatiladi?",
  options: [
    { id: "opt-1", text: "let", isCorrect: true },
    { id: "opt-2", text: "var", isCorrect: false },
    { id: "opt-3", text: "const", isCorrect: false },
    { id: "opt-4", text: "Barchasi to'g'ri", isCorrect: false },
  ],
  orderIndex: 1,
};

const mockQuestionWith2Options: QuizQuestionType = {
  id: "q-2",
  text: "JavaScript interpreted tilmi?",
  options: [
    { id: "opt-a", text: "Ha", isCorrect: true },
    { id: "opt-b", text: "Yo'q", isCorrect: false },
  ],
  orderIndex: 2,
};

const mockQuestionWith6Options: QuizQuestionType = {
  id: "q-3",
  text: "Qaysi biri JavaScript ma'lumot turi emas?",
  options: [
    { id: "opt-1", text: "string", isCorrect: false },
    { id: "opt-2", text: "number", isCorrect: false },
    { id: "opt-3", text: "boolean", isCorrect: false },
    { id: "opt-4", text: "integer", isCorrect: true },
    { id: "opt-5", text: "undefined", isCorrect: false },
    { id: "opt-6", text: "null", isCorrect: false },
  ],
  orderIndex: 3,
};

describe("QuizQuestion", () => {
  it("renders question text (Requirement 4.1)", () => {
    render(
      <QuizQuestion
        question={mockQuestion}
        selectedOptionId={undefined}
        onSelectOption={vi.fn()}
        questionNumber={1}
        totalQuestions={5}
        showResult={false}
      />
    );

    expect(
      screen.getByText(
        "JavaScript dasturlash tilida qaysi kalit so'z o'zgaruvchi e'lon qilish uchun ishlatiladi?"
      )
    ).toBeTruthy();
  });

  it("renders all answer options (Requirement 4.2 - 4 options)", () => {
    render(
      <QuizQuestion
        question={mockQuestion}
        selectedOptionId={undefined}
        onSelectOption={vi.fn()}
        questionNumber={1}
        totalQuestions={5}
        showResult={false}
      />
    );

    expect(screen.getByText("let")).toBeTruthy();
    expect(screen.getByText("var")).toBeTruthy();
    expect(screen.getByText("const")).toBeTruthy();
    expect(screen.getByText("Barchasi to'g'ri")).toBeTruthy();
  });

  it("supports 2 answer options minimum (Requirement 4.2)", () => {
    render(
      <QuizQuestion
        question={mockQuestionWith2Options}
        selectedOptionId={undefined}
        onSelectOption={vi.fn()}
        questionNumber={2}
        totalQuestions={5}
        showResult={false}
      />
    );

    expect(screen.getByText("Ha")).toBeTruthy();
    expect(screen.getByText("Yo'q")).toBeTruthy();
  });

  it("supports 6 answer options maximum (Requirement 4.2)", () => {
    render(
      <QuizQuestion
        question={mockQuestionWith6Options}
        selectedOptionId={undefined}
        onSelectOption={vi.fn()}
        questionNumber={3}
        totalQuestions={5}
        showResult={false}
      />
    );

    expect(screen.getByText("string")).toBeTruthy();
    expect(screen.getByText("number")).toBeTruthy();
    expect(screen.getByText("boolean")).toBeTruthy();
    expect(screen.getByText("integer")).toBeTruthy();
    expect(screen.getByText("undefined")).toBeTruthy();
    expect(screen.getByText("null")).toBeTruthy();
  });

  it("displays progress indicator with current question number (Requirement 4.1)", () => {
    render(
      <QuizQuestion
        question={mockQuestion}
        selectedOptionId={undefined}
        onSelectOption={vi.fn()}
        questionNumber={3}
        totalQuestions={10}
        showResult={false}
      />
    );

    expect(screen.getByText("Savol 3 / 10")).toBeTruthy();
  });

  it("displays progress percentage", () => {
    render(
      <QuizQuestion
        question={mockQuestion}
        selectedOptionId={undefined}
        onSelectOption={vi.fn()}
        questionNumber={2}
        totalQuestions={4}
        showResult={false}
      />
    );

    expect(screen.getByText("50%")).toBeTruthy();
  });

  it("highlights selected option (Requirement 4.8)", () => {
    render(
      <QuizQuestion
        question={mockQuestion}
        selectedOptionId="opt-2"
        onSelectOption={vi.fn()}
        questionNumber={1}
        totalQuestions={5}
        showResult={false}
      />
    );

    const buttons = screen.getAllByRole("button");
    const selectedButton = buttons.find(
      (btn) => btn.getAttribute("aria-pressed") === "true"
    );
    expect(selectedButton).toBeTruthy();
  });

  it("calls onSelectOption when an option is clicked", () => {
    const onSelectOption = vi.fn();
    render(
      <QuizQuestion
        question={mockQuestion}
        selectedOptionId={undefined}
        onSelectOption={onSelectOption}
        questionNumber={1}
        totalQuestions={5}
        showResult={false}
      />
    );

    const buttons = screen.getAllByRole("button");
    buttons[0].click();
    expect(onSelectOption).toHaveBeenCalledWith("opt-1");
  });

  it("shows correct/incorrect indicators when showResult is true (Requirement 4.5)", () => {
    render(
      <QuizQuestion
        question={mockQuestion}
        selectedOptionId="opt-2"
        onSelectOption={vi.fn()}
        questionNumber={1}
        totalQuestions={5}
        showResult={true}
        correctOptionId="opt-1"
      />
    );

    // Should show correct answer marker
    expect(screen.getByLabelText("To'g'ri javob")).toBeTruthy();
    // Should show incorrect submitted answer marker
    expect(screen.getByLabelText("Noto'g'ri javob")).toBeTruthy();
  });
});
