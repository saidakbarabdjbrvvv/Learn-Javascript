/**
 * Sandbox Manager for isolated JavaScript code execution
 * Validates: Requirements 3.6, 3.8, 3.9
 *
 * Manages Web Worker lifecycle for code execution:
 * - Creates a new Worker for each execution
 * - Terminates previous Worker before starting a new one (Requirement 3.9)
 * - Enforces 5-second timeout (Requirement 3.6)
 * - Returns CodeExecutorResult from worker (includes truncation at 1000 lines — Requirement 3.8)
 */

import type { CodeExecutorResult } from "@/workers/code-executor.worker";

const EXECUTION_TIMEOUT_MS = 5000;

export class SandboxManager {
  private currentWorker: Worker | null = null;
  private timeoutId: ReturnType<typeof setTimeout> | null = null;

  /**
   * Execute JavaScript code in an isolated Web Worker.
   * Terminates any previous execution before starting a new one.
   * Returns a timeout result if execution exceeds 5 seconds.
   */
  async execute(code: string): Promise<CodeExecutorResult> {
    // Terminate any in-progress execution (Requirement 3.9)
    this.terminate();

    return new Promise<CodeExecutorResult>((resolve) => {
      this.currentWorker = new Worker(
        new URL("../../workers/code-executor.worker.ts", import.meta.url)
      );

      // Set 5-second timeout (Requirement 3.6)
      this.timeoutId = setTimeout(() => {
        this.terminate();
        resolve({
          status: "timeout",
          output: [],
          executionTime: EXECUTION_TIMEOUT_MS,
          truncated: false,
          lineCount: 0,
        });
      }, EXECUTION_TIMEOUT_MS);

      // Handle successful response from worker
      this.currentWorker.onmessage = (event: MessageEvent<CodeExecutorResult>) => {
        if (this.timeoutId) {
          clearTimeout(this.timeoutId);
          this.timeoutId = null;
        }
        this.currentWorker = null;
        resolve(event.data);
      };

      // Handle worker errors
      this.currentWorker.onerror = () => {
        if (this.timeoutId) {
          clearTimeout(this.timeoutId);
          this.timeoutId = null;
        }
        this.currentWorker = null;
        resolve({
          status: "error",
          output: [],
          error: { type: "WorkerError", message: "Code execution failed unexpectedly" },
          executionTime: 0,
          truncated: false,
          lineCount: 0,
        });
      };

      // Send code to worker for execution
      this.currentWorker.postMessage({ code });
    });
  }

  /**
   * Terminate the current Worker and clear any pending timeout.
   */
  terminate(): void {
    if (this.currentWorker) {
      this.currentWorker.terminate();
      this.currentWorker = null;
    }
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }
}
