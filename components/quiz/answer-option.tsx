"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle, Circle } from "lucide-react";
import type { QuizOption } from "@/types/quiz";

export interface AnswerOptionProps {
  option: QuizOption;
  isSelected: boolean;
  showResult: boolean;
  wasSubmitted: boolean;
  onSelect: (optionId: string) => void;
  disabled?: boolean;
  index?: number;
}

/**
 * Single answer option component for quiz questions.
 * Enhanced with larger tap targets, gradient borders, and better hover effects.
 * Validates: Requirements 4.2, 4.3, 4.5
 */
export function AnswerOption({
  option,
  isSelected,
  showResult,
  wasSubmitted,
  onSelect,
  disabled = false,
  index = 0,
}: AnswerOptionProps) {
  const handleClick = () => {
    if (!disabled && !showResult) {
      onSelect(option.id);
    }
  };

  const getOptionStyle = () => {
    if (showResult) {
      if (option.isCorrect) {
        return "border-green-500 bg-green-50/80 dark:bg-green-950/40 shadow-sm shadow-green-200 dark:shadow-green-900/30";
      }
      if (wasSubmitted && !option.isCorrect) {
        return "border-red-500 bg-red-50/80 dark:bg-red-950/40 shadow-sm shadow-red-200 dark:shadow-red-900/30";
      }
      return "border-muted opacity-50";
    }
    if (isSelected) {
      return "border-primary bg-primary/5 dark:bg-primary/10 shadow-md shadow-primary/10 ring-2 ring-primary/20";
    }
    return "border-muted/60 hover:border-primary/60 hover:bg-accent/40 hover:shadow-sm hover:scale-[1.01] active:scale-[0.99]";
  };

  const optionLetters = ["A", "B", "C", "D", "E", "F"];

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      disabled={disabled || showResult}
      initial={{ opacity: 0, x: -15 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05, ease: "easeOut" }}
      className={cn(
        "w-full flex items-center gap-4 rounded-xl border-2 px-5 py-4 sm:py-5 text-left",
        "transition-all duration-200 ease-out",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed",
        getOptionStyle()
      )}
      aria-pressed={isSelected}
      aria-label={`Javob varianti: ${option.text}`}
    >
      {/* Letter indicator / result icon */}
      <span className="flex-shrink-0">
        {showResult ? (
          option.isCorrect ? (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 15 }}
            >
              <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" aria-label="To'g'ri javob" />
            </motion.span>
          ) : wasSubmitted ? (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 15 }}
            >
              <XCircle className="h-6 w-6 text-red-600 dark:text-red-400" aria-label="Noto'g'ri javob" />
            </motion.span>
          ) : (
            <Circle className="h-6 w-6 text-muted-foreground/40" />
          )
        ) : (
          <span
            className={cn(
              "flex items-center justify-center h-8 w-8 rounded-full text-xs font-bold transition-all duration-200",
              isSelected
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/60 text-muted-foreground border border-muted"
            )}
          >
            {optionLetters[index]}
          </span>
        )}
      </span>

      {/* Option text */}
      <span className="flex-1 text-base font-medium leading-relaxed">{option.text}</span>

      {/* Result badge */}
      {showResult && option.isCorrect && (
        <motion.span
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-xs font-semibold text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/40 px-2 py-1 rounded-full"
        >
          To&apos;g&apos;ri ✓
        </motion.span>
      )}
      {showResult && wasSubmitted && !option.isCorrect && (
        <motion.span
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/40 px-2 py-1 rounded-full"
        >
          Noto&apos;g&apos;ri ✗
        </motion.span>
      )}
    </motion.button>
  );
}
