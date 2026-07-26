"use client";

/**
 * Challenge sahifasi — challenge ochish, kod yozish, submit, natijalarni ko'rsatish
 * - Fetch challenge data on mount (GET /api/challenges/[id])
 * - Display challenge description with test case count
 * - Show Monaco Editor with starterCode
 * - "Submit Solution" button → POST to /api/challenges/[id]/submit with { code }
 * - Display test results after submission (pass/fail for each test case)
 * - Show overall pass/fail status
 * - If passed, show success message and optionally link back to lesson
 * - Loading skeleton while fetching
 * - Error state on failure
 * - Reject empty code submission on client side (Req 6.9)
 * - Framer Motion animations for page transitions
 * Validates: Requirements 6.1, 6.2, 6.3, 6.5
 */

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Lightbulb, PartyPopper } from "lucide-react";

import { ChallengeDescription } from "@/components/challenge/challenge-description";
import { ChallengeEditor } from "@/components/challenge/challenge-editor";
import { TestResults } from "@/components/challenge/test-results";
import { LoadingSkeleton } from "@/components/shared/loading-skeleton";
import { ErrorState, useLoadingTimeout } from "@/components/shared/error-state";
import { AnimatedContainer } from "@/components/shared/animated-container";
import { Button } from "@/components/ui/button";
import type { Challenge, ChallengeSubmissionResult } from "@/types/challenge";

export default function ChallengePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const challengeId = params.id;

  // State
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<ChallengeSubmissionResult | null>(null);
  const [showHint, setShowHint] = useState(false);

  // Timeout handling — show error if loading takes more than 10 seconds (Requirement 8.7)
  const { isTimedOut, resetTimeout } = useLoadingTimeout(isLoading);

  // Fetch challenge data on mount (Requirement 6.1)
  useEffect(() => {
    if (!challengeId) return;

    const fetchChallenge = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/challenges/${challengeId}`);
        const data = await response.json();

        if (!data.success) {
          setError(data.error.message);
          setIsLoading(false);
          return;
        }

        setChallenge(data.data);
        setCode(data.data.starterCode);
        setIsLoading(false);
      } catch {
        setError("Topshiriqni yuklashda xatolik. Qayta urinib ko'ring.");
        setIsLoading(false);
      }
    };

    fetchChallenge();
  }, [challengeId]);

  // Handle code change
  const handleCodeChange = useCallback((newCode: string) => {
    setCode(newCode);
    // Clear submit error when user edits code
    setSubmitError(null);
  }, []);

  // Handle reset to starter code
  const handleReset = useCallback(() => {
    if (challenge) {
      setCode(challenge.starterCode);
      setResult(null);
      setSubmitError(null);
    }
  }, [challenge]);

  // Handle solution submission (Requirement 6.2, 6.3, 6.5, 6.9)
  const handleSubmit = useCallback(async () => {
    if (!challengeId) return;

    // Client-side empty code rejection (Requirement 6.9)
    if (!code || code.trim().length === 0) {
      setSubmitError("Yechim kodi talab qilinadi. Bo'sh kod yuborib bo'lmaydi.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setResult(null);

    try {
      const response = await fetch(`/api/challenges/${challengeId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await response.json();

      if (!data.success) {
        setSubmitError(data.error.message);
        setIsSubmitting(false);
        return;
      }

      setResult(data.data);
      setIsSubmitting(false);
    } catch {
      setSubmitError("Yechimni yuborishda xatolik. Qayta urinib ko'ring.");
      setIsSubmitting(false);
    }
  }, [challengeId, code]);

  // Go back
  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  // Loading state (Requirement 8.5)
  if (isLoading && !isTimedOut) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <ChallengeLoadingSkeleton />
      </main>
    );
  }

  // Timeout state (Requirement 8.7) — loading exceeded 10 seconds
  if (isTimedOut) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <AnimatedContainer animation="fadeIn">
          <ErrorState
            message="Amaliy topshiriq — yuklash vaqti tugadi."
            isTimeout={true}
            onRetry={() => {
              resetTimeout();
              if (challengeId) {
                setIsLoading(true);
                setError(null);
                fetch(`/api/challenges/${challengeId}`)
                  .then((r) => r.json())
                  .then((data) => {
                    if (!data.success) {
                      setError(data.error.message);
                    } else {
                      setChallenge(data.data);
                      setCode(data.data.starterCode);
                    }
                    setIsLoading(false);
                  })
                  .catch(() => {
                    setError("Topshiriqni yuklashda xatolik. Qayta urinib ko'ring.");
                    setIsLoading(false);
                  });
              }
            }}
          />
        </AnimatedContainer>
      </main>
    );
  }

  // Error state (Requirement 8.6)
  if (error && !challenge) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <AnimatedContainer animation="fadeIn">
          <ErrorState
            message={error}
            onRetry={() => {
              if (challengeId) {
                setIsLoading(true);
                setError(null);
                fetch(`/api/challenges/${challengeId}`)
                  .then((r) => r.json())
                  .then((data) => {
                    if (!data.success) {
                      setError(data.error.message);
                    } else {
                      setChallenge(data.data);
                      setCode(data.data.starterCode);
                    }
                    setIsLoading(false);
                  })
                  .catch(() => {
                    setError("Topshiriqni yuklashda xatolik. Qayta urinib ko'ring.");
                    setIsLoading(false);
                  });
              }
            }}
          />
        </AnimatedContainer>
      </main>
    );
  }

  // No challenge loaded
  if (!challenge) return null;

  return (
    <main className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Back navigation */}
      <AnimatedContainer animation="slideUp">
        <button
          onClick={handleBack}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Orqaga
        </button>
        <p className="text-xs font-medium text-primary/70 uppercase tracking-wide mb-2">
          Amaliy topshiriq
        </p>
      </AnimatedContainer>

      {/* Challenge description (Requirement 6.1) */}
      <AnimatedContainer animation="slideUp" delay={0.05}>
        <ChallengeDescription
          title={challenge.title}
          description={challenge.description}
          testCaseCount={challenge.testCaseCount}
        />
      </AnimatedContainer>

      {/* Hint section (Requirement 6.7) */}
      {challenge.hint && (
        <AnimatedContainer animation="fadeIn" delay={0.1}>
          <div className="mt-4">
            {!showHint ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowHint(true)}
                className="text-muted-foreground"
              >
                <Lightbulb className="h-4 w-4" />
                Ko&apos;rsatma olish
              </Button>
            ) : (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                transition={{ duration: 0.3 }}
                className="p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800/50"
              >
                <div className="flex items-start gap-2">
                  <Lightbulb className="h-4 w-4 text-yellow-600 dark:text-yellow-400 mt-0.5 shrink-0" />
                  <p className="text-sm text-yellow-800 dark:text-yellow-300">
                    {challenge.hint}
                  </p>
                </div>
              </motion.div>
            )}
          </div>
        </AnimatedContainer>
      )}

      {/* Code editor (Requirement 6.1) */}
      <AnimatedContainer animation="fadeIn" delay={0.15}>
        <div className="mt-6">
          <ChallengeEditor
            code={code}
            starterCode={challenge.starterCode}
            isSubmitting={isSubmitting}
            onCodeChange={handleCodeChange}
            onSubmit={handleSubmit}
            onReset={handleReset}
          />
        </div>
      </AnimatedContainer>

      {/* Submit error message (Requirement 6.9) */}
      {submitError && (
        <AnimatedContainer animation="fadeIn">
          <p className="text-sm text-destructive mt-3" role="alert">
            {submitError}
          </p>
        </AnimatedContainer>
      )}

      {/* Test results (Requirements 6.2, 6.3, 6.5) */}
      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="mt-6"
          >
            <TestResults result={result} />

            {/* Success message with link back (Requirement 6.3) */}
            {result.passed && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="mt-4 p-4 rounded-lg bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800/50 text-center"
              >
                <div className="flex flex-col items-center gap-2">
                  <PartyPopper className="h-8 w-8 text-green-600 dark:text-green-400" />
                  <p className="font-semibold text-green-800 dark:text-green-300">
                    Tabriklaymiz! Topshiriq muvaffaqiyatli bajarildi! 🎉
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleBack}
                    className="mt-2"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Darsga qaytish
                  </Button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

/**
 * Challenge loading skeleton
 * Validates: Requirement 8.5
 */
function ChallengeLoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Back button skeleton */}
      <div className="h-4 w-16 bg-muted rounded" />

      {/* Title + badge skeleton */}
      <div className="flex items-center justify-between">
        <div className="h-8 w-2/3 bg-muted rounded" />
        <div className="h-6 w-16 bg-muted rounded-full" />
      </div>

      {/* Description skeleton */}
      <div className="space-y-2">
        <div className="h-4 w-full bg-muted rounded" />
        <div className="h-4 w-5/6 bg-muted rounded" />
        <div className="h-4 w-3/4 bg-muted rounded" />
      </div>

      {/* Editor skeleton */}
      <div className="border border-border rounded-lg overflow-hidden">
        <div className="h-10 bg-muted border-b border-border" />
        <div className="h-[350px] bg-muted/50" />
      </div>
    </div>
  );
}
