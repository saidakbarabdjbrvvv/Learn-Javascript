"use client";

import { AnimatedContainer } from "@/components/shared/animated-container";
import { AnswerOption } from "@/components/quiz/answer-option";
import type { QuizQuestion as QuizQuestionType, QuizOption } from "@/types/quiz";

export interface QuizQuestionProps {
  question: QuizQuestionType;
  selectedOptionId: string | undefined;
  onSelectOption: (optionId: string) => void;
  questionNumber: number;
  totalQuestions: number;
  showResult: boolean;
  correctOptionId?: string;
  isCorrect?: boolean;
}

/**
 * Quiz question component — displays question text and answer options.
 * Enhanced with step dots, better progress display, and more whitespace.
 * Validates: Requirements 4.1, 4.2, 4.8
 */
export function QuizQuestion({
  question,
  selectedOptionId,
  onSelectOption,
  questionNumber,
  totalQuestions,
  showResult,
  correctOptionId,
}: QuizQuestionProps) {
  return (
    <AnimatedContainer animation="fadeIn" className="space-y-8">
      {/* Progress section */}
      <div className="space-y-3">
        {/* Step fraction and percentage */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-foreground">
            Savol {questionNumber} / {totalQuestions}
          </span>
          <span className="text-sm font-medium text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
            {Math.round((questionNumber / totalQuestions) * 100)}%
          </span>
        </div>

        {/* Progress bar with step dots */}
        <div className="relative">
          <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary/80 to-primary rounded-full transition-all duration-500 ease-out"
              style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
            />
          </div>
          {/* Step dots */}
          <div className="flex justify-between mt-1.5">
            {Array.from({ length: totalQuestions }, (_, i) => (
              <span
                key={i}
                className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                  i < questionNumber
                    ? "bg-primary"
                    : i === questionNumber - 1
                    ? "bg-primary"
                    : "bg-muted-foreground/20"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Question text */}
      <h2 className="text-xl sm:text-2xl font-bold text-foreground leading-relaxed tracking-tight">
        {question.text}
      </h2>

      {/* Answer options with more spacing */}
      <div className="space-y-3 sm:space-y-4">
        {question.options.map((option: QuizOption, index: number) => (
          <AnswerOption
            key={option.id}
            option={
              showResult
                ? { ...option, isCorrect: option.id === correctOptionId }
                : option
            }
            isSelected={selectedOptionId === option.id}
            showResult={showResult}
            wasSubmitted={showResult && selectedOptionId === option.id}
            onSelect={onSelectOption}
            disabled={showResult}
            index={index}
          />
        ))}
      </div>
    </AnimatedContainer>
  );
}
