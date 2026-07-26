"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface ErrorStateProps {
  /** Error message to display */
  message: string;
  /** Callback when retry button is clicked */
  onRetry?: () => void;
  /** Whether to indicate that user input is preserved (Requirement 8.6) */
  preserveInput?: boolean;
  /** Whether this error is a timeout error (Requirement 8.7) */
  isTimeout?: boolean;
  /** Additional CSS class names */
  className?: string;
}

/**
 * Error state component.
 * Displays an error message + retry button (Requirement 8.6).
 * Shows timeout message when loading doesn't complete within 10s (Requirement 8.7).
 * Retry action re-executes the failed operation (Requirement 8.8).
 */
export function ErrorState({
  message,
  onRetry,
  preserveInput = false,
  isTimeout = false,
  className,
}: ErrorStateProps) {
  const Icon = isTimeout ? Clock : AlertCircle;

  return (
    <Card className={cn("border-destructive/50", className)}>
      <CardContent className="flex flex-col items-center justify-center p-4 sm:p-6 text-center space-y-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
          <Icon className="h-6 w-6 text-destructive" aria-hidden="true" />
        </div>

        <div className="space-y-1 overflow-wrap">
          <p className="text-sm font-medium text-destructive" role="alert">
            {message}
          </p>
          {isTimeout && (
            <p className="text-xs text-muted-foreground">
              So&apos;rov 10 soniya ichida javob bermadi. Internet aloqangizni tekshiring.
            </p>
          )}
          {preserveInput && (
            <p className="text-xs text-muted-foreground">
              Kiritilgan ma&apos;lumotlaringiz saqlanib qolgan.
            </p>
          )}
        </div>

        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="mt-2"
          >
            Qayta urinish
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Hook to handle loading timeout (Requirement 8.7).
 * Shows error state if content doesn't load within 10 seconds.
 * Returns { isTimedOut, resetTimeout }.
 */
export function useLoadingTimeout(isLoading: boolean, timeoutMs: number = 10000) {
  const [isTimedOut, setIsTimedOut] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isLoading) {
      setIsTimedOut(false);
      timeoutRef.current = setTimeout(() => {
        setIsTimedOut(true);
      }, timeoutMs);
    } else {
      // Clear timeout when loading finishes
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      setIsTimedOut(false);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [isLoading, timeoutMs]);

  const resetTimeout = () => {
    setIsTimedOut(false);
  };

  return { isTimedOut, resetTimeout };
}
