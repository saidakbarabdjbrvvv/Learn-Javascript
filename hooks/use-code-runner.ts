"use client";

import { useState, useRef, useCallback, useEffect } from "react";

import type { CodeExecutorResult } from "@/workers/code-executor.worker";
import { SandboxManager } from "@/lib/code-runner/sandbox";

export interface UseCodeRunnerReturn {
  /** Execute JavaScript code in the sandbox */
  execute: (code: string) => Promise<void>;
  /** Cancel the current execution */
  cancel: () => void;
  /** Whether code is currently executing */
  isExecuting: boolean;
  /** The final execution result (null if no execution has completed) */
  result: CodeExecutorResult | null;
  /** Streaming output lines (updated during execution) */
  output: string[];
  /** Error message if something went wrong outside of code execution */
  error: string | null;
}

/**
 * Custom React hook for managing code execution via SandboxManager.
 * Validates: Requirements 3.3, 3.7, 3.9
 *
 * - Creates and maintains a SandboxManager instance across renders (useRef)
 * - Provides execute(code) that sets isExecuting, calls sandbox.execute, and updates result
 * - Provides cancel() that terminates the current worker
 * - Exposes isExecuting, result, output (streaming), and error state
 * - Cleans up worker on component unmount
 */
export function useCodeRunner(): UseCodeRunnerReturn {
  const sandboxRef = useRef<SandboxManager | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [result, setResult] = useState<CodeExecutorResult | null>(null);
  const [output, setOutput] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Lazily initialize SandboxManager
  const getSandbox = useCallback((): SandboxManager => {
    if (!sandboxRef.current) {
      sandboxRef.current = new SandboxManager();
    }
    return sandboxRef.current;
  }, []);

  // Execute code in the sandbox (Requirement 3.3, 3.7, 3.9)
  const execute = useCallback(
    async (code: string): Promise<void> => {
      setIsExecuting(true);
      setError(null);
      setOutput([]);
      setResult(null);

      try {
        const sandbox = getSandbox();
        const executionResult = await sandbox.execute(code);

        // Update streaming output with the final output (Requirement 3.7)
        setOutput(executionResult.output);
        setResult(executionResult);
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "An unexpected error occurred during execution";
        setError(message);
      } finally {
        setIsExecuting(false);
      }
    },
    [getSandbox]
  );

  // Cancel execution by terminating the worker (Requirement 3.9)
  const cancel = useCallback((): void => {
    const sandbox = sandboxRef.current;
    if (sandbox) {
      sandbox.terminate();
    }
    setIsExecuting(false);
  }, []);

  // Cleanup worker on unmount
  useEffect(() => {
    return () => {
      if (sandboxRef.current) {
        sandboxRef.current.terminate();
        sandboxRef.current = null;
      }
    };
  }, []);

  return {
    execute,
    cancel,
    isExecuting,
    result,
    output,
    error,
  };
}
