"use client";

/**
 * Challenge Description component
 * Enhanced with card-based layout, nice borders, emoji icons for sections.
 * Validates: Requirement 6.1
 */

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileCode2, FlaskConical, Target } from "lucide-react";

interface ChallengeDescriptionProps {
  title: string;
  description: string;
  testCaseCount: number;
}

export function ChallengeDescription({
  title,
  description,
  testCaseCount,
}: ChallengeDescriptionProps) {
  return (
    <Card className="border-2 border-border/60 shadow-sm overflow-hidden">
      <CardContent className="p-5 sm:p-6 space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-primary/10 shrink-0">
              <Target className="h-5 w-5 text-primary" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-foreground overflow-wrap leading-tight">
                {title}
              </h1>
            </div>
          </div>
          <Badge variant="secondary" className="flex items-center gap-1.5 shrink-0 px-3 py-1.5 text-xs font-semibold">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            {testCaseCount} test
          </Badge>
        </div>

        {/* Description with better formatting */}
        <div className="border-t border-border/50 pt-4">
          <div className="flex items-start gap-2.5">
            <FileCode2 className="h-4 w-4 text-muted-foreground mt-1 shrink-0" aria-hidden="true" />
            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap overflow-wrap text-sm sm:text-base">
              {description}
            </p>
          </div>
        </div>

        {/* Encouragement message */}
        <div className="bg-muted/40 rounded-lg px-4 py-3 border border-border/40">
          <p className="text-xs sm:text-sm text-muted-foreground">
            🚀 Kodni yozing va test natijalarini ko&apos;ring. Xato bo&apos;lsa xavotir olmang — qayta urinib ko&apos;ring!
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
