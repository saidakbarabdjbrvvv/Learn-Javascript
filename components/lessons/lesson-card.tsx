"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface LessonCardProps {
  /** Dars ma'lumotlari */
  lesson: {
    id: string;
    slug: string;
    title: string;
    orderIndex: number;
    completed?: boolean;
  };
}

/**
 * Dars kartochkasi — title, tartib raqami, va completion badge
 * Link to /lessons/[slug]
 * Uses shadcn/ui Card
 * Validates: Requirements 2.1, 2.2, 2.5
 */
export function LessonCard({ lesson }: LessonCardProps) {
  return (
    <Link href={`/lessons/${lesson.slug}`} className="block group">
      <Card
        className={cn(
          "transition-colors hover:border-primary/50 hover:shadow-md",
          lesson.completed && "border-green-500/30 bg-green-50/50 dark:bg-green-950/20"
        )}
      >
        <CardContent className="flex items-center gap-3 p-4">
          {/* Order number */}
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-medium",
              lesson.completed
                ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
                : "bg-muted text-muted-foreground"
            )}
          >
            {lesson.orderIndex}
          </span>

          {/* Title */}
          <span className="flex-1 text-sm font-medium text-foreground group-hover:text-primary transition-colors">
            {lesson.title}
          </span>

          {/* Completion badge */}
          {lesson.completed && (
            <CheckCircle2
              className="h-5 w-5 shrink-0 text-green-600 dark:text-green-400"
              aria-label="Tugatilgan"
            />
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
