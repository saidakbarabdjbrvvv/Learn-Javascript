"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface LoadingSkeletonProps {
  /** Skeleton variant type */
  variant?: "card" | "text" | "page";
  /** Number of skeleton items to render */
  count?: number;
  /** Additional CSS class names */
  className?: string;
}

/**
 * Reusable loading skeleton component.
 * Renders within 100ms of load beginning (Requirement 8.5).
 * SSR-safe — uses only CSS animations (no JS timers for display).
 */
export function LoadingSkeleton({
  variant = "text",
  count = 1,
  className,
}: LoadingSkeletonProps) {
  const items = Array.from({ length: count }, (_, i) => i);

  if (variant === "card") {
    return (
      <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
        {items.map((i) => (
          <div
            key={i}
            className="rounded-lg border bg-card p-6 shadow-sm space-y-4"
          >
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-9 w-24 mt-2" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "page") {
    return (
      <div className={cn("space-y-6", className)}>
        {/* Page header skeleton */}
        <div className="space-y-3">
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        {/* Page content skeleton */}
        <div className="space-y-4">
          {items.map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/6" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Default: text variant
  return (
    <div className={cn("space-y-2", className)}>
      {items.map((i) => (
        <Skeleton key={i} className="h-4 w-full" />
      ))}
    </div>
  );
}
