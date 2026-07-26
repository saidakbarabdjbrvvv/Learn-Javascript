"use client";

import { motion } from "framer-motion";
import { AnimatedContainer } from "@/components/shared/animated-container";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Trophy, RotateCcw, Star, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { QuizResult, QuizQuestion } from "@/types/quiz";

export interface QuizResultsProps {
  result: QuizResult;
  questions: QuizQuestion[];
  answers: Map<string, string>;
  onRetake?: () => void;
  onBack?: () => void;
}

/**
 * Quiz results component — displays score and per-question results.
 * Enhanced with confetti-like animation for high scores.
 * Validates: Requirements 4.4, 4.5
 */
export function QuizResults({
  result,
  questions,
  answers,
  onRetake,
  onBack,
}: QuizResultsProps) {
  const isHighScore = result.score >= 80;
  const isPerfect = result.score === 100;

  const getScoreColor = () => {
    if (result.score >= 80) return "text-green-600 dark:text-green-400";
    if (result.score >= 50) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getScoreBg = () => {
    if (result.score >= 80) return "bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800";
    if (result.score >= 50) return "bg-yellow-50 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-800";
    return "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800";
  };

  const getMessage = () => {
    if (isPerfect) return "Mukammal natija! Siz ajoyibsiz! 🎉";
    if (result.score >= 80) return "Zo'r natija! Davom eting! 💪";
    if (result.score >= 50) return "Yaxshi harakat! Yana bir oz mashq qiling 📚";
    return "Xavotir olmang — qayta o'rganing va urinib ko'ring! 🌱";
  };

  return (
    <div className="space-y-8">
      {/* Score card */}
      <AnimatedContainer animation="scale">
        <Card className={cn("border-2 relative overflow-hidden", getScoreBg())}>
          {/* Celebration particles for high scores */}
          {isHighScore && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {Array.from({ length: 12 }, (_, i) => (
                <motion.div
                  key={i}
                  className={cn(
                    "absolute w-2 h-2 rounded-full",
                    i % 3 === 0 ? "bg-yellow-400" : i % 3 === 1 ? "bg-green-400" : "bg-primary"
                  )}
                  initial={{
                    x: "50%",
                    y: "50%",
                    opacity: 0,
                    scale: 0,
                  }}
                  animate={{
                    x: `${15 + Math.random() * 70}%`,
                    y: `${10 + Math.random() * 80}%`,
                    opacity: [0, 1, 0],
                    scale: [0, 1.5, 0],
                  }}
                  transition={{
                    duration: 1.5,
                    delay: i * 0.08,
                    ease: "easeOut",
                  }}
                />
              ))}
            </div>
          )}

          <CardContent className="flex flex-col items-center justify-center p-10 text-center space-y-4 relative z-10">
            {isPerfect ? (
              <motion.div
                initial={{ rotate: -10, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 12 }}
              >
                <Sparkles className="h-14 w-14 text-yellow-500" aria-hidden="true" />
              </motion.div>
            ) : isHighScore ? (
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Trophy className="h-14 w-14 text-green-500" aria-hidden="true" />
              </motion.div>
            ) : (
              <Trophy className={cn("h-12 w-12", getScoreColor())} aria-hidden="true" />
            )}

            <div className="space-y-2">
              <motion.p
                className={cn("text-5xl sm:text-6xl font-bold", getScoreColor())}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              >
                {result.score}%
              </motion.p>
              <p className="text-base text-muted-foreground">
                {result.correctAnswers} / {result.totalQuestions} to&apos;g&apos;ri javob
              </p>
              <p className="text-sm font-medium text-foreground/80 mt-2">
                {getMessage()}
              </p>
            </div>

            {/* Stars for high score */}
            {isHighScore && (
              <motion.div
                className="flex gap-1 mt-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                {Array.from({ length: isPerfect ? 5 : result.score >= 90 ? 4 : 3 }, (_, i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.5 + i * 0.1, type: "spring" }}
                  >
                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </CardContent>
        </Card>
      </AnimatedContainer>

      {/* Per-question results */}
      <AnimatedContainer animation="slideUp" delay={0.1}>
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-foreground">
            Savollar bo&apos;yicha natijalar
          </h3>
          <div className="space-y-3">
            {result.questionResults.map((qr, index) => {
              const question = questions.find((q) => q.id === qr.questionId);
              const selectedOption = question?.options.find(
                (o) => o.id === qr.selectedOptionId
              );
              const correctOption = question?.options.find(
                (o) => o.id === qr.correctOptionId
              );

              return (
                <motion.div
                  key={qr.questionId}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + index * 0.05 }}
                >
                  <Card
                    className={cn(
                      "border transition-colors",
                      qr.isCorrect
                        ? "border-green-200 dark:border-green-800/60"
                        : "border-red-200 dark:border-red-800/60"
                    )}
                  >
                    <CardContent className="p-4 sm:p-5 space-y-2">
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 mt-0.5">
                          {qr.isCorrect ? (
                            <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                          )}
                        </span>
                        <div className="flex-1 space-y-1.5">
                          <p className="text-sm sm:text-base font-medium text-foreground">
                            {index + 1}. {question?.text}
                          </p>
                          {!qr.isCorrect && (
                            <div className="text-xs sm:text-sm space-y-1 mt-2 pl-2 border-l-2 border-muted">
                              <p className="text-red-600 dark:text-red-400">
                                ✗ Sizning javobingiz: {selectedOption?.text || "—"}
                              </p>
                              <p className="text-green-600 dark:text-green-400">
                                ✓ To&apos;g&apos;ri javob: {correctOption?.text || "—"}
                              </p>
                            </div>
                          )}
                          {qr.isCorrect && (
                            <p className="text-xs sm:text-sm text-green-600 dark:text-green-400">
                              ✓ {correctOption?.text}
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </AnimatedContainer>

      {/* Action buttons */}
      <AnimatedContainer animation="fadeIn" delay={0.2}>
        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          {onRetake && (
            <Button onClick={onRetake} variant="outline" size="lg" className="flex-1">
              <RotateCcw className="h-4 w-4" />
              Qayta ishlash
            </Button>
          )}
          {onBack && (
            <Button onClick={onBack} size="lg" className="flex-1">
              Darsga qaytish
            </Button>
          )}
        </div>
      </AnimatedContainer>
    </div>
  );
}
