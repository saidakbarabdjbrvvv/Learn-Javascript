/**
 * AnswerOption component unit tests
 * Validates: Requirements 4.2, 4.3, 4.5
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AnswerOption } from "./answer-option";
import type { QuizOption } from "@/types/quiz";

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
  },
}));

const mockOption: QuizOption = {
  id: "opt-1",
  text: "JavaScript is a programming language",
  isCorrect: true,
};

const mockIncorrectOption: QuizOption = {
  id: "opt-2",
  text: "JavaScript is a markup language",
  isCorrect: false,
};

describe("AnswerOption", () => {
  it("renders option text (Requirement 4.2)", () => {
    render(
      <AnswerOption
        option={mockOption}
        isSelected={false}
        showResult={false}
        wasSubmitted={false}
        onSelect={vi.fn()}
      />
    );
    expect(screen.getByText("JavaScript is a programming language")).toBeTruthy();
  });

  it("calls onSelect when clicked (Requirement 4.3)", () => {
    const onSelect = vi.fn();
    render(
      <AnswerOption
        option={mockOption}
        isSelected={false}
        showResult={false}
        wasSubmitted={false}
        onSelect={onSelect}
      />
    );

    fireEvent.click(screen.getByRole("button"));
    expect(onSelect).toHaveBeenCalledWith("opt-1");
  });

  it("does not call onSelect when disabled", () => {
    const onSelect = vi.fn();
    render(
      <AnswerOption
        option={mockOption}
        isSelected={false}
        showResult={false}
        wasSubmitted={false}
        onSelect={onSelect}
        disabled
      />
    );

    fireEvent.click(screen.getByRole("button"));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("does not call onSelect when showing results", () => {
    const onSelect = vi.fn();
    render(
      <AnswerOption
        option={mockOption}
        isSelected={false}
        showResult={true}
        wasSubmitted={false}
        onSelect={onSelect}
      />
    );

    fireEvent.click(screen.getByRole("button"));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("shows selected state via aria-pressed (Requirement 4.3)", () => {
    render(
      <AnswerOption
        option={mockOption}
        isSelected={true}
        showResult={false}
        wasSubmitted={false}
        onSelect={vi.fn()}
      />
    );

    expect(screen.getByRole("button").getAttribute("aria-pressed")).toBe("true");
  });

  it("shows correct answer icon when result is shown (Requirement 4.5)", () => {
    render(
      <AnswerOption
        option={mockOption}
        isSelected={false}
        showResult={true}
        wasSubmitted={false}
        onSelect={vi.fn()}
      />
    );

    expect(screen.getByLabelText("To'g'ri javob")).toBeTruthy();
  });

  it("shows incorrect answer icon for wrong submitted option (Requirement 4.5)", () => {
    render(
      <AnswerOption
        option={mockIncorrectOption}
        isSelected={false}
        showResult={true}
        wasSubmitted={true}
        onSelect={vi.fn()}
      />
    );

    expect(screen.getByLabelText("Noto'g'ri javob")).toBeTruthy();
  });

  it("shows 'To'g'ri' badge for correct option in results", () => {
    render(
      <AnswerOption
        option={mockOption}
        isSelected={false}
        showResult={true}
        wasSubmitted={false}
        onSelect={vi.fn()}
      />
    );

    expect(screen.getByText("To'g'ri")).toBeTruthy();
  });

  it("shows 'Noto'g'ri' badge for incorrectly submitted option", () => {
    render(
      <AnswerOption
        option={mockIncorrectOption}
        isSelected={false}
        showResult={true}
        wasSubmitted={true}
        onSelect={vi.fn()}
      />
    );

    expect(screen.getByText("Noto'g'ri")).toBeTruthy();
  });

  it("has accessible label for option", () => {
    render(
      <AnswerOption
        option={mockOption}
        isSelected={false}
        showResult={false}
        wasSubmitted={false}
        onSelect={vi.fn()}
      />
    );

    expect(
      screen.getByLabelText("Javob varianti: JavaScript is a programming language")
    ).toBeTruthy();
  });
});
