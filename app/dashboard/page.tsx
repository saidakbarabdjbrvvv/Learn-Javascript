"use client";

/**
 * Progress Dashboard sahifasi
 * Foydalanuvchining tugallangan darslar, viktorinalar, mashqlar soni
 * va har bir modul uchun completion percentage ko'rsatiladi.
 * Validates: Requirements 5.5, 5.6, 5.7, 8.1
 */

import { useEffect, useState, useCallback } from "react";
import { AnimatedContainer } from "@/components/shared/animated-container";
import { LoadingSkeleton } from "@/components/shared/loading-skeleton";
import { ErrorState, useLoadingTimeout } from "@/components/shared/error-state";
import { StatsOverview } from "@/components/progress/stats-overview";
import { ModuleProgress } from "@/components/progress/module-progress";
import type { UserProgress } from "@/types/progress";

export default function DashboardPage() {
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProgress = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/progress");
      const data = await response.json();

      if (!data.success) {
        setError(data.error?.message || "Ma'lumotlarni yuklashda xatolik yuz berdi.");
        return;
      }

      setProgress(data.data);
    } catch {
      setError("Tarmoq xatosi. Iltimos, internet aloqangizni tekshiring.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  // Timeout handling — show error if loading takes more than 10 seconds (Requirement 8.7)
  const { isTimedOut, resetTimeout } = useLoadingTimeout(isLoading);

  // Loading state — skeleton placeholder (Requirement 8.5)
  if (isLoading && !isTimedOut) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-6">
          <div className="space-y-3">
            <LoadingSkeleton variant="text" count={1} className="max-w-[200px]" />
            <LoadingSkeleton variant="text" count={1} className="max-w-[350px]" />
          </div>
          <LoadingSkeleton variant="card" count={3} />
          <div className="space-y-4">
            <LoadingSkeleton variant="text" count={4} />
          </div>
        </div>
      </main>
    );
  }

  // Timeout state (Requirement 8.7) — loading exceeded 10 seconds
  if (isTimedOut) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <AnimatedContainer animation="fadeIn">
          <ErrorState
            message="Ma'lumotlarni yuklash vaqti tugadi."
            isTimeout={true}
            onRetry={() => {
              resetTimeout();
              fetchProgress();
            }}
          />
        </AnimatedContainer>
      </main>
    );
  }

  // Error state — error message + retry button (Requirement 8.6, 8.8)
  if (error) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <AnimatedContainer animation="fadeIn">
          <ErrorState message={error} onRetry={fetchProgress} />
        </AnimatedContainer>
      </main>
    );
  }

  // Success state
  if (!progress) return null;

  return (
    <main className="container mx-auto px-4 py-8 max-w-4xl">
      <AnimatedContainer animation="slideUp">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Progress</h1>
          <p className="mt-2 text-muted-foreground">
            O&apos;quv progressingizni kuzating. Darslar, viktorinalar va mashqlar bo&apos;yicha
            statistika.
          </p>
        </div>
      </AnimatedContainer>

      <div className="space-y-8">
        {/* Stats overview — 3 cards */}
        <AnimatedContainer animation="fadeIn" delay={0.1}>
          <StatsOverview
            completedLessons={progress.completedLessons}
            completedQuizzes={progress.completedQuizzes}
            passedChallenges={progress.passedChallenges}
          />
        </AnimatedContainer>

        {/* Module progress list */}
        <AnimatedContainer animation="fadeIn" delay={0.2}>
          <ModuleProgress modules={progress.moduleProgress} />
        </AnimatedContainer>
      </div>
    </main>
  );
}
