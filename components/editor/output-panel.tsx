"use client";

import type { CodeExecutorResult } from "@/workers/code-executor.worker";
import { Loader2 } from "lucide-react";

interface OutputPanelProps {
  result: CodeExecutorResult | null;
  isExecuting: boolean;
}

/**
 * Output panel component to display code execution results.
 * Validates: Requirements 3.3, 3.4, 3.5, 3.6, 3.7, 3.8
 *
 * Displays different states:
 * - Running: spinner with loading text
 * - Success: green text with output lines
 * - Error: red text with error type and message
 * - Timeout: yellow warning text
 * - Truncated: orange notice with output
 * - No output: gray indication text
 */
export function OutputPanel({ result, isExecuting }: OutputPanelProps) {
  return (
    <div className="border-t border-border bg-muted/30">
      {/* Panel header */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-border bg-muted/50">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          Natija
        </span>
        {result && !isExecuting && (
          <span className="text-xs text-muted-foreground">
            {result.executionTime.toFixed(0)}ms
          </span>
        )}
      </div>

      {/* Output content */}
      <div className="p-3 max-h-[200px] overflow-y-auto overflow-x-auto font-mono text-sm min-w-0">
        {isExecuting && <ExecutingState />}
        {!isExecuting && !result && <IdleState />}
        {!isExecuting && result && <ResultContent result={result} />}
      </div>
    </div>
  );
}

function ExecutingState() {
  return (
    <div className="flex items-center gap-2 text-muted-foreground">
      <Loader2 className="h-4 w-4 animate-spin" />
      <span>Kod bajarilmoqda...</span>
    </div>
  );
}

function IdleState() {
  return (
    <p className="text-muted-foreground text-sm italic">
      Kodni ishga tushirish uchun Run tugmasini bosing
    </p>
  );
}

function ResultContent({ result }: { result: CodeExecutorResult }) {
  switch (result.status) {
    case "error":
      return <ErrorOutput result={result} />;
    case "timeout":
      return <TimeoutOutput />;
    case "truncated":
      return <TruncatedOutput result={result} />;
    case "success":
      return <SuccessOutput result={result} />;
    default:
      return null;
  }
}

function SuccessOutput({ result }: { result: CodeExecutorResult }) {
  // Check for "no output" indicator (Requirement 3.4)
  if (result.lineCount === 0) {
    return (
      <p className="text-muted-foreground italic">
        Kod muvaffaqiyatli bajarildi, lekin hech qanday natija chiqarilmadi.
      </p>
    );
  }

  return (
    <div className="space-y-0">
      {result.output.map((line, index) => (
        <pre key={index} className="text-green-600 dark:text-green-400 whitespace-pre-wrap break-all">
          {line}
        </pre>
      ))}
    </div>
  );
}

function ErrorOutput({ result }: { result: CodeExecutorResult }) {
  return (
    <div className="space-y-1">
      {/* Show any output that was produced before the error */}
      {result.output.length > 0 && (
        <div className="space-y-0 mb-2">
          {result.output.map((line, index) => (
            <pre key={index} className="text-green-600 dark:text-green-400 whitespace-pre-wrap break-all">
              {line}
            </pre>
          ))}
        </div>
      )}
      {/* Error details (Requirement 3.5) */}
      {result.error && (
        <div className="text-red-600 dark:text-red-400">
          <span className="font-semibold">{result.error.type}:</span>{" "}
          <span>{result.error.message}</span>
        </div>
      )}
    </div>
  );
}

function TimeoutOutput() {
  return (
    <div className="text-yellow-600 dark:text-yellow-400 flex items-center gap-2">
      <span className="font-semibold">⚠ Timeout:</span>
      <span>Kod bajarish 5 soniyadan oshdi va to&apos;xtatildi.</span>
    </div>
  );
}

function TruncatedOutput({ result }: { result: CodeExecutorResult }) {
  return (
    <div className="space-y-1">
      {/* Truncation notice (Requirement 3.8) */}
      <div className="text-orange-600 dark:text-orange-400 text-xs font-medium mb-1">
        ⚠ Natija 1000 qatordan oshdi va qisqartirildi.
      </div>
      {/* Output lines */}
      <div className="space-y-0">
        {result.output.map((line, index) => (
          <pre key={index} className="text-green-600 dark:text-green-400 whitespace-pre-wrap break-all">
            {line}
          </pre>
        ))}
      </div>
    </div>
  );
}
