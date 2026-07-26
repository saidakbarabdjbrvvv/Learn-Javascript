"use client";

import { type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { AnimatedContainer } from "@/components/shared/animated-container";
import { cn } from "@/lib/utils";

export interface ProgressCardProps {
  /** Icon component to display */
  icon: LucideIcon;
  /** Card title / label */
  title: string;
  /** Main value to display (e.g., count number) */
  value: string | number;
  /** Optional description text */
  description?: string;
  /** Animation delay for staggered entrance */
  delay?: number;
  /** Additional CSS class names */
  className?: string;
}

/**
 * Individual progress element card (reusable).
 * Shows an icon, title, value, and optional description.
 * Uses shadcn/ui Card with Framer Motion entrance animation.
 * Validates: Requirements 5.5, 8.1, 8.2
 */
export function ProgressCard({
  icon: Icon,
  title,
  value,
  description,
  delay = 0,
  className,
}: ProgressCardProps) {
  return (
    <AnimatedContainer animation="scale" delay={delay}>
      <Card className={cn("transition-colors", className)}>
        <CardContent className="flex items-center gap-4 p-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-sm font-medium text-muted-foreground truncate">
              {title}
            </p>
            {description && (
              <p className="text-xs text-muted-foreground/70 mt-0.5 truncate">
                {description}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </AnimatedContainer>
  );
}
