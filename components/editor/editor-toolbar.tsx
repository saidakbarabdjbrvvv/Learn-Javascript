"use client";

import { Button } from "@/components/ui/button";
import { Play, RotateCcw, Loader2 } from "lucide-react";

interface EditorToolbarProps {
  onRun: () => void;
  onReset: () => void;
  isExecuting: boolean;
  readOnly?: boolean;
}

/**
 * Editor toolbar component with Run and Reset buttons.
 * Validates: Requirements 3.3, 3.7, 3.9, 3.10
 *
 * Features:
 * - Run button triggers code execution (disabled during execution)
 * - Reset button restores original code
 * - Shows execution status: idle, running (spinner), completed
 * - Hides action buttons in readOnly mode
 */
export function EditorToolbar({ onRun, onReset, isExecuting, readOnly = false }: EditorToolbarProps) {
  return (
    <div className="flex items-center justify-between px-3 py-2 bg-muted/50 border-b border-border">
      {/* Left side: action buttons */}
      <div className="flex items-center gap-2">
        {!readOnly && (
          <>
            {/* Run button */}
            <Button
              variant="default"
              size="sm"
              onClick={onRun}
              disabled={isExecuting}
              aria-label="Kodni ishga tushirish"
            >
              {isExecuting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">
                {isExecuting ? "Bajarilmoqda..." : "Run"}
              </span>
            </Button>

            {/* Reset button */}
            <Button
              variant="outline"
              size="sm"
              onClick={onReset}
              aria-label="Kodni boshlang'ich holatga qaytarish"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Reset</span>
            </Button>
          </>
        )}
        {readOnly && (
          <span className="text-xs text-muted-foreground italic">Faqat o&apos;qish uchun</span>
        )}
      </div>

      {/* Right side: status indicator */}
      <div className="flex items-center gap-1.5">
        <div
          className={`h-2 w-2 rounded-full ${
            isExecuting
              ? "bg-yellow-500 animate-pulse"
              : "bg-green-500"
          }`}
        />
        <span className="text-xs text-muted-foreground hidden sm:inline">
          {isExecuting ? "Bajarilmoqda" : "Tayyor"}
        </span>
      </div>
    </div>
  );
}
