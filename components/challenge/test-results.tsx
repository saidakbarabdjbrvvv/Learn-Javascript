"use client";

/**
 * Test Results component
 * Enhanced with animated checkmarks, clearer pass/fail, progress bar showing passed/total.
 * Validates: Requirements 6.2, 6.3, 6.5, 6.8
 */

import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Clock, AlertTriangle, PartyPopper } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { TestCaseResult, ChallengeSubmissionResult } from "@/types/challenge";

interface TestResultsProps {
  result: ChallengeSubmissionResult;
}

const statusIcons: Record<TestCaseResult["status"], React.ReactNode> = {
  pass: <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />,
  fail: <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />,
  timeout: <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />,
  error: <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />,
};

const statusLabels: Record<TestCaseResult["status"], string> = {
  pass: "O'tdi ✓",
  fail: "Xato ✗",
  timeout: "Vaqt tugadi",
  error: "Xatolik",
};

const statusBadgeVariants: Record<TestCaseResult["status"], "success" | "error" | "warning"> = {
  pass: "success",
  fail: "error",
  timeout: "warning",
  error: "error",
};

export function TestResults({ result }: TestResultsProps) {
  const passedCount = result.results.filter((r) => r.status === "pass").length;
  const totalCount = result.results.length;
  const progressPercent = (passedCount / totalCount) * 100;

  return (
    <div className="space-y-5">
      {/* Overall status card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <Card
          className={
            result.passed
              ? "border-2 border-green-500/60 bg-green-50/60 dark:bg-green-900/15"
              : "border-2 border-red-500/60 bg-red-50/60 dark:bg-red-900/15"
          }
        >
          <CardContent className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {result.passed ? (
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 12 }}
                  >
                    <PartyPopper className="h-8 w-8 text-green-600 dark:text-green-400" />
                  </motion.div>
                ) : (
                  <XCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
                )}
                <div>
                  <p className="font-bold text-lg text-foreground">
                    {result.passed
                      ? "Barcha testlar o'tdi! 🎉"
                      : "Ba'zi testlar muvaffaqiyatsiz"}
                  </p>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {result.passed
                      ? "Ajoyib! Keyingi topshiriqqa o'tishingiz mumkin."
                      : "Kodni tekshirib, qayta urinib ko'ring."}
                  </p>
                </div>
              </div>
              <Badge
                variant={result.passed ? "success" : "error"}
                className="text-sm px-3 py-1"
              >
                {result.passed ? "MUVAFFAQIYAT" : "XATO"}
              </Badge>
            </div>

            {/* Progress bar showing passed/total */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Natija: {passedCount} / {totalCount} test
                </span>
                <span className="font-semibold text-foreground">
                  {Math.round(progressPercent)}%
                </span>
              </div>
              <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${
                    result.passed
                      ? "bg-gradient-to-r from-green-400 to-green-600"
                      : "bg-gradient-to-r from-red-400 to-red-600"
                  }`}
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Individual test case results */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Test natijalari
        </h4>
        {result.results.map((testResult, index) => (
          <motion.div
            key={testResult.testCaseId}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.08 }}
          >
            <TestCaseItem testResult={testResult} index={index} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

interface TestCaseItemProps {
  testResult: TestCaseResult;
  index: number;
}

function TestCaseItem({ testResult, index }: TestCaseItemProps) {
  const isFailing = testResult.status !== "pass";

  return (
    <Card className={isFailing ? "border-red-200 dark:border-red-900/50" : "border-green-200/60 dark:border-green-900/40"}>
      <CardContent className="p-4 space-y-3">
        {/* Test header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: index * 0.08, type: "spring", stiffness: 300 }}
            >
              {statusIcons[testResult.status]}
            </motion.span>
            <span className="text-sm font-semibold text-foreground">
              Test #{index + 1}
            </span>
          </div>
          <Badge variant={statusBadgeVariants[testResult.status]} className="text-xs">
            {statusLabels[testResult.status]}
          </Badge>
        </div>

        {/* Show details for failing tests */}
        {isFailing && (
          <div className="mt-2 space-y-2 text-sm font-mono bg-muted/50 rounded-lg p-3.5 overflow-x-auto max-w-full border border-border/50">
            <div className="overflow-wrap">
              <span className="text-muted-foreground font-sans text-xs uppercase tracking-wide">Kirish: </span>
              <span className="text-foreground break-all">{testResult.input}</span>
            </div>
            <div className="overflow-wrap">
              <span className="text-muted-foreground font-sans text-xs uppercase tracking-wide">Kutilgan: </span>
              <span className="text-green-700 dark:text-green-400 break-all font-semibold">
                {testResult.expectedOutput}
              </span>
            </div>
            {testResult.producedOutput !== undefined && (
              <div className="overflow-wrap">
                <span className="text-muted-foreground font-sans text-xs uppercase tracking-wide">Natija: </span>
                <span className="text-red-700 dark:text-red-400 break-all font-semibold">
                  {testResult.producedOutput}
                </span>
              </div>
            )}
            {testResult.error && (
              <div className="pt-2 border-t border-border overflow-wrap">
                <span className="text-muted-foreground font-sans text-xs uppercase tracking-wide">Xato: </span>
                <span className="text-red-700 dark:text-red-400 break-all">
                  [{testResult.error.type}] {testResult.error.message}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Show success message for passing tests */}
        {!isFailing && (
          <p className="text-xs text-green-600 dark:text-green-400 pl-7">
            ✓ Test muvaffaqiyatli o&apos;tdi
          </p>
        )}
      </CardContent>
    </Card>
  );
}
