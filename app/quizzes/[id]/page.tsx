"use client";

/**
 * Quiz sahifasi — savollarni bitta-bitta ko'rsatish, javob tanlash, natija
 * - Savollar orderIndex tartibida ko'rsatiladi
 * - Javob tanlash majburiy (keyingiga o'tish uchun)
 * - Oxirgi savolda yakuniy submit
 * - Quiz tark etilsa progress discard qilinadi (resetQuiz)
 * - Natija Progress Tracker ga yuboriladi (submit API orqali)
 * Validates: Requirements 4.1, 4.4, 4.5, 4.6, 4.7
 */

import { useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Send } from "lucide-react";

import { useQuizStore } from "@/stores/quiz-store";
import { QuizQuestion } from "@/components/quiz/quiz-question";
import { QuizResults } from "@/components/quiz/quiz-results";
import { LoadingSkeleton } from "@/components/shared/loading-skeleton";
import { ErrorState, useLoadingTimeout } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { AnimatedContainer } from "@/components/shared/animated-container";

export default function QuizPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const quizId = params.id;

  const {
    currentQuiz,
    currentQuestionIndex,
    answers,
    result,
    isSubmitting,
    isLoading,
    error,
    loadQuiz,
    selectAnswer,
    submitAnswer,
    nextQuestion,
    previousQuestion,
    submitQuiz,
    resetQuiz,
    getCurrentQuestion,
  } = useQuizStore();

  // Timeout handling — show error if loading takes more than 10 seconds (Requirement 8.7)
  const { isTimedOut, resetTimeout } = useLoadingTimeout(isLoading);

  // Fetch quiz on mount
  useEffect(() => {
    if (quizId) {
      loadQuiz(quizId);
    }
  }, [quizId, loadQuiz]);

  // Discard progress on unmount (Requirement 4.6)
  // If user leaves before submitting final question, reset quiz state
  useEffect(() => {
    return () => {
      // Only reset if quiz hasn't been completed (no result)
      const state = useQuizStore.getState();
      if (!state.result) {
        resetQuiz();
      }
    };
  }, [resetQuiz]);

  const currentQuestion = getCurrentQuestion();
  const totalQuestions = currentQuiz?.questions.length ?? 0;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const selectedOptionId = currentQuestion
    ? answers.get(currentQuestion.id)
    : undefined;
  const hasSelectedAnswer = !!selectedOptionId;

  // Handle "Next" or "Submit" action
  const handleNext = useCallback(async () => {
    // submitAnswer validates that an answer is selected
    const valid = submitAnswer();
    if (!valid) return;

    if (isLastQuestion) {
      // Submit the entire quiz (Requirement 4.4, 4.7)
      await submitQuiz();
    } else {
      // Move to next question
      nextQuestion();
    }
  }, [submitAnswer, isLastQuestion, submitQuiz, nextQuestion]);

  // Handle option selection
  const handleSelectOption = useCallback(
    (optionId: string) => {
      if (currentQuestion) {
        selectAnswer(currentQuestion.id, optionId);
      }
    },
    [currentQuestion, selectAnswer]
  );

  // Retake quiz
  const handleRetake = useCallback(() => {
    if (quizId) {
      loadQuiz(quizId);
    }
  }, [quizId, loadQuiz]);

  // Go back to lesson
  const handleBack = useCallback(() => {
    resetQuiz();
    router.back();
  }, [resetQuiz, router]);

  // Loading state (Requirement 8.5)
  if (isLoading && !isTimedOut) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <QuizLoadingSkeleton />
      </main>
    );
  }

  // Timeout state (Requirement 8.7) — loading exceeded 10 seconds
  if (isTimedOut) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <AnimatedContainer animation="fadeIn">
          <ErrorState
            message="Bilimingizni tekshiring — yuklash vaqti tugadi."
            isTimeout={true}
            onRetry={() => {
              resetTimeout();
              if (quizId) loadQuiz(quizId);
            }}
          />
        </AnimatedContainer>
      </main>
    );
  }

  // Error state (Requirement 8.6)
  if (error && !currentQuiz) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <AnimatedContainer animation="fadeIn">
          <ErrorState
            message={error}
            onRetry={() => quizId && loadQuiz(quizId)}
          />
        </AnimatedContainer>
      </main>
    );
  }

  // No quiz loaded
  if (!currentQuiz) {
    return null;
  }

  // Results view (Requirement 4.4, 4.5)
  if (result) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <AnimatedContainer animation="slideUp">
          <h1 className="text-2xl font-bold text-foreground mb-6">
            Bilimingizni tekshiring
          </h1>
        </AnimatedContainer>
        <QuizResults
          result={result}
          questions={currentQuiz.questions}
          answers={answers}
          onRetake={handleRetake}
          onBack={handleBack}
        />
      </main>
    );
  }

  // Quiz question view
  return (
    <main className="container mx-auto px-4 py-8 max-w-2xl">
      {/* Header */}
      <AnimatedContainer animation="slideUp">
        <div className="mb-6 space-y-1">
          <button
            onClick={handleBack}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Chiqish
          </button>
          <h1 className="text-2xl font-bold text-foreground">
            Bilimingizni tekshiring
          </h1>
          <p className="text-sm text-muted-foreground">{currentQuiz.title}</p>
        </div>
      </AnimatedContainer>

      {/* Question with animated transition */}
      <AnimatePresence mode="wait">
        {currentQuestion && (
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <QuizQuestion
              question={currentQuestion}
              selectedOptionId={selectedOptionId}
              onSelectOption={handleSelectOption}
              questionNumber={currentQuestionIndex + 1}
              totalQuestions={totalQuestions}
              showResult={false}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error message (e.g. "Javob variantini tanlang") */}
      {error && (
        <AnimatedContainer animation="fadeIn">
          <p className="text-sm text-destructive mt-3" role="alert">
            {error}
          </p>
        </AnimatedContainer>
      )}

      {/* Navigation buttons */}
      <AnimatedContainer animation="fadeIn" delay={0.1}>
        <div className="flex items-center justify-between mt-8">
          <Button
            variant="outline"
            onClick={previousQuestion}
            disabled={currentQuestionIndex === 0}
          >
            <ArrowLeft className="h-4 w-4" />
            Oldingi
          </Button>

          <Button
            onClick={handleNext}
            disabled={!hasSelectedAnswer || isSubmitting}
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Yuborilmoqda...
              </span>
            ) : isLastQuestion ? (
              <span className="flex items-center gap-2">
                <Send className="h-4 w-4" />
                Yakunlash
              </span>
            ) : (
              <span className="flex items-center gap-2">
                Keyingi
                <ArrowRight className="h-4 w-4" />
              </span>
            )}
          </Button>
        </div>
      </AnimatedContainer>
    </main>
  );
}

/**
 * Quiz loading skeleton — shows while quiz data is being fetched
 * Validates: Requirement 8.5
 */
function QuizLoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Title skeleton */}
      <div className="space-y-2">
        <div className="h-4 w-16 bg-muted rounded" />
        <div className="h-8 w-2/3 bg-muted rounded" />
      </div>

      {/* Progress bar skeleton */}
      <div className="space-y-2">
        <div className="flex justify-between">
          <div className="h-4 w-24 bg-muted rounded" />
          <div className="h-4 w-8 bg-muted rounded" />
        </div>
        <div className="h-2 w-full bg-muted rounded-full" />
      </div>

      {/* Question text skeleton */}
      <div className="h-6 w-full bg-muted rounded" />

      {/* Answer options skeleton */}
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-14 w-full bg-muted rounded-lg border border-muted"
          />
        ))}
      </div>

      {/* Button skeleton */}
      <div className="flex justify-between pt-4">
        <div className="h-10 w-24 bg-muted rounded" />
        <div className="h-10 w-24 bg-muted rounded" />
      </div>
    </div>
  );
}
