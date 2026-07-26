"use client";

import { AnimatedContainer } from "@/components/shared/animated-container";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ModuleProgress as ModuleProgressType } from "@/types/progress";
import { cn } from "@/lib/utils";

export interface ModuleProgressProps {
  /** List of modules with progress data */
  modules: ModuleProgressType[];
}

/**
 * List of modules with progress bars.
 * Each shows module name, completion percentage (text and visual bar),
 * and completed/total count.
 * Validates: Requirements 5.6, 5.7, 8.1
 */
export function ModuleProgress({ modules }: ModuleProgressProps) {
  if (modules.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-sm text-muted-foreground">
            Hozircha modullar mavjud emas.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Modullar bo&apos;yicha progress</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {modules.map((module, index) => (
          <AnimatedContainer
            key={module.moduleId}
            animation="slideUp"
            delay={0.05 * index}
          >
            <ModuleProgressItem module={module} />
          </AnimatedContainer>
        ))}
      </CardContent>
    </Card>
  );
}

interface ModuleProgressItemProps {
  module: ModuleProgressType;
}

function ModuleProgressItem({ module }: ModuleProgressItemProps) {
  const isComplete = module.completionPercentage === 100;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-foreground truncate pr-4">
          {module.moduleName}
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-muted-foreground">
            {module.completedLessons}/{module.totalLessons}
          </span>
          <span
            className={cn(
              "text-sm font-semibold",
              isComplete ? "text-green-600 dark:text-green-400" : "text-foreground"
            )}
          >
            {module.completionPercentage}%
          </span>
        </div>
      </div>
      {/* Progress bar */}
      <div
        className="h-2 w-full rounded-full bg-secondary"
        role="progressbar"
        aria-valuenow={module.completionPercentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${module.moduleName} — ${module.completionPercentage}% tugallangan`}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500 ease-out",
            isComplete
              ? "bg-green-600 dark:bg-green-500"
              : "bg-primary"
          )}
          style={{ width: `${module.completionPercentage}%` }}
        />
      </div>
    </div>
  );
}
