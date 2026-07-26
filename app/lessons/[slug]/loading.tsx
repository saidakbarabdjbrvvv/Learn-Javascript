import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading skeleton for single lesson page — displayed within 100ms via Suspense
 * Validates: Requirements 8.5
 */
export default function LessonLoading() {
  return (
    <main className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Back navigation skeleton */}
      <div className="mb-6">
        <Skeleton className="h-4 w-40" />
      </div>

      {/* Header skeleton */}
      <div className="mb-8 space-y-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-8 w-2/3" />
      </div>

      {/* Content skeleton */}
      <div className="space-y-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
      </div>

      {/* Code example skeleton */}
      <div className="mt-8 space-y-4">
        <Skeleton className="h-6 w-40" />
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="px-4 py-2 border-b border-border bg-muted/50">
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="p-4 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      </div>

      {/* Mark complete button skeleton */}
      <div className="mt-10 pt-6 border-t border-border">
        <Skeleton className="h-10 w-40" />
      </div>
    </main>
  );
}
