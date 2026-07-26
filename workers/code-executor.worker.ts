/**
 * Web Worker for isolated JavaScript code execution
 * Validates: Requirements 3.3, 3.5, 3.6, 3.8, 3.11
 *
 * This worker executes user-submitted JavaScript code in an isolated context:
 * - Blocks access to dangerous globals (fetch, XMLHttpRequest, WebSocket, localStorage, etc.)
 * - Captures console output (log, warn, error, info)
 * - Enforces a maximum of 1000 lines of output
 * - Reports execution time, errors, and truncation status
 * - Timeout is handled externally by SandboxManager (5 seconds)
 */

export interface CodeExecutorMessage {
  code: string;
}

export interface CodeExecutorResult {
  status: "success" | "error" | "timeout" | "truncated";
  output: string[];
  error?: { type: string; message: string };
  executionTime: number;
  truncated: boolean;
  lineCount: number;
}

const MAX_OUTPUT_LINES = 1000;

/**
 * Execute code in an isolated scope with blocked globals and captured console output.
 */
function executeCode(code: string): CodeExecutorResult {
  const output: string[] = [];
  let truncated = false;
  let lineCount = 0;

  // Helper to add output lines with truncation check
  function addOutput(line: string): void {
    if (truncated) return;
    lineCount++;
    if (lineCount > MAX_OUTPUT_LINES) {
      truncated = true;
      return;
    }
    output.push(line);
  }

  // Create console overrides that capture output
  const consoleMethods = {
    log: (...args: unknown[]) => {
      addOutput(args.map(formatValue).join(" "));
    },
    warn: (...args: unknown[]) => {
      addOutput(`[warn] ${args.map(formatValue).join(" ")}`);
    },
    error: (...args: unknown[]) => {
      addOutput(`[error] ${args.map(formatValue).join(" ")}`);
    },
    info: (...args: unknown[]) => {
      addOutput(`[info] ${args.map(formatValue).join(" ")}`);
    },
  };

  const startTime = performance.now();

  try {
    // Create a function with blocked globals and custom console
    // The Function constructor creates a function in the global scope,
    // but we shadow dangerous globals by passing them as parameters set to undefined
    const blockedGlobals = [
      "fetch",
      "XMLHttpRequest",
      "WebSocket",
      "localStorage",
      "sessionStorage",
      "document",
      "window",
      "importScripts",
      "navigator",
      "location",
      "indexedDB",
      "caches",
      "cookieStore",
    ];

    // Build parameter names and values for the sandboxed function
    const paramNames = ["console", ...blockedGlobals];
    const paramValues: unknown[] = [
      consoleMethods,
      ...blockedGlobals.map(() => undefined),
    ];

    // Use Function constructor to create isolated execution
    // eslint-disable-next-line no-new-func
    const sandboxedFn = new Function(...paramNames, code);
    sandboxedFn(...paramValues);

    const executionTime = performance.now() - startTime;

    // Check if output was truncated
    if (truncated) {
      return {
        status: "truncated",
        output,
        executionTime,
        truncated: true,
        lineCount: MAX_OUTPUT_LINES,
      };
    }

    // Check if no output was produced
    if (output.length === 0) {
      return {
        status: "success",
        output: ["// No output"],
        executionTime,
        truncated: false,
        lineCount: 0,
      };
    }

    return {
      status: "success",
      output,
      executionTime,
      truncated: false,
      lineCount: output.length,
    };
  } catch (err: unknown) {
    const executionTime = performance.now() - startTime;

    let errorType = "Error";
    let errorMessage = "Unknown error occurred";

    if (err instanceof Error) {
      errorType = err.constructor.name || "Error";
      errorMessage = err.message;
    } else if (typeof err === "string") {
      errorMessage = err;
    }

    return {
      status: "error",
      output,
      error: { type: errorType, message: errorMessage },
      executionTime,
      truncated,
      lineCount: output.length,
    };
  }
}

/**
 * Format a value for console output display.
 */
function formatValue(value: unknown): string {
  if (value === null) return "null";
  if (value === undefined) return "undefined";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (typeof value === "symbol") return value.toString();
  if (typeof value === "bigint") return `${value}n`;
  if (typeof value === "function") {
    return `[Function: ${value.name || "anonymous"}]`;
  }
  if (Array.isArray(value)) {
    try {
      return JSON.stringify(value);
    } catch {
      return "[Array]";
    }
  }
  if (typeof value === "object") {
    try {
      return JSON.stringify(value);
    } catch {
      return "[Object]";
    }
  }
  return String(value);
}

// Listen for messages from the main thread
self.onmessage = function (event: MessageEvent<CodeExecutorMessage>) {
  const { code } = event.data;
  const result = executeCode(code);
  self.postMessage(result);
};
