"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface MarkCompleteButtonProps {
  /** Lesson ID to mark as completed */
  lessonId: string;
  /** Whether the lesson is already completed */
  initialCompleted?: boolean;
}

/**
 * "Darsni tugatish" tugmasi — authenticated foydalanuvchilar uchun
 * POST /api/progress ga so'rov yuboradi
 * Agar dars allaqachon tugatilgan bo'lsa, badge ko'rsatadi
 * Validates: Requirements 2.5, 5.1
 */
export function MarkCompleteButton({
  lessonId,
  initialCompleted = false,
}: MarkCompleteButtonProps) {
  const [completed, setCompleted] = useState(initialCompleted);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleMarkComplete() {
    if (completed || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "lesson",
          entityId: lessonId,
          status: "completed",
        }),
      });

      if (response.ok) {
        setCompleted(true);
      } else {
        const data = await response.json().catch(() => null);
        setError(
          data?.error?.message || "Xatolik yuz berdi. Qayta urinib ko'ring."
        );
      }
    } catch {
      setError("Tarmoq xatoligi. Qayta urinib ko'ring.");
    } finally {
      setIsLoading(false);
    }
  }

  if (completed) {
    return (
      <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
        <CheckCircle2 className="h-5 w-5" />
        <span className="text-sm font-medium">Dars tugatilgan</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Button
        onClick={handleMarkComplete}
        disabled={isLoading}
        className={cn("gap-2")}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <CheckCircle2 className="h-4 w-4" />
        )}
        Darsni tugatish
      </Button>
      {error && (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
