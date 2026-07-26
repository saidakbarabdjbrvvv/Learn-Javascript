"use client";

import { BookOpen, HelpCircle, Trophy } from "lucide-react";
import { ProgressCard } from "@/components/progress/progress-card";

export interface StatsOverviewProps {
  /** Number of completed lessons */
  completedLessons: number;
  /** Number of completed quizzes */
  completedQuizzes: number;
  /** Number of passed challenges */
  passedChallenges: number;
}

/**
 * Three stat cards: Completed Lessons, Completed Quizzes, Passed Challenges.
 * Each with an icon, count number, and label.
 * Uses shadcn/ui Card via ProgressCard.
 * Validates: Requirements 5.5, 8.1
 */
export function StatsOverview({
  completedLessons,
  completedQuizzes,
  passedChallenges,
}: StatsOverviewProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <ProgressCard
        icon={BookOpen}
        title="Tugallangan darslar"
        value={completedLessons}
        description="Barcha o'qilgan darslar"
        delay={0}
      />
      <ProgressCard
        icon={HelpCircle}
        title="Tugallangan viktorinalar"
        value={completedQuizzes}
        description="Ishlangan viktorinalar"
        delay={0.1}
      />
      <ProgressCard
        icon={Trophy}
        title="Muvaffaqiyatli mashqlar"
        value={passedChallenges}
        description="Yechilgan kod mashqlari"
        delay={0.2}
      />
    </div>
  );
}
