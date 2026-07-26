/**
 * Unit tests for the code-executor worker logic
 * Tests the executeCode function behavior without requiring an actual Web Worker environment
 * Validates: Requirements 3.3, 3.5, 3.6, 3.8, 3.11
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

// We need to test the worker's logic. Since it's a worker file,
// we'll extract and test the logic by importing it in a way that works in Node.
// We mock `self.onmessage` and `self.postMessage` to test the worker.

// Mock the worker's global environment
const mockPostMessage = vi.fn();
const mockSelf = {
  onmessage: null as ((event: MessageEvent) => void) | null,
  postMessage: mockPostMessage,
};

// Mock global self and performance
vi.stubGlobal("self", mockSelf);
vi.stubGlobal(
  "performance",
  globalThis.performance || { now: () => Date.now() }
);

// Import the worker (this will set self.onmessage)
await import("./code-executor.worker");

function executeInWorker(code: string) {
  mockPostMessage.mockClear();
  const handler = mockSelf.onmessage as (event: MessageEvent) => void;
  handler({ data: { code } } as MessageEvent);
  return mockPostMessage.mock.calls[0][0];
}

describe("code-executor.worker", () => {
  beforeEach(() => {
    mockPostMessage.mockClear();
  });

  describe("console output capture (Requirement 3.3)", () => {
    it("should capture console.log output", () => {
      const result = executeInWorker('console.log("hello world")');
      expect(result.status).toBe("success");
      expect(result.output).toContain("hello world");
      expect(result.lineCount).toBe(1);
    });

    it("should capture multiple console.log calls", () => {
      const result = executeInWorker(
        'console.log("line 1"); console.log("line 2"); console.log("line 3")'
      );
      expect(result.status).toBe("success");
      expect(result.output).toEqual(["line 1", "line 2", "line 3"]);
      expect(result.lineCount).toBe(3);
    });

    it("should capture console.warn with [warn] prefix", () => {
      const result = executeInWorker('console.warn("warning message")');
      expect(result.status).toBe("success");
      expect(result.output[0]).toBe("[warn] warning message");
    });

    it("should capture console.error with [error] prefix", () => {
      const result = executeInWorker('console.error("error message")');
      expect(result.status).toBe("success");
      expect(result.output[0]).toBe("[error] error message");
    });

    it("should capture console.info with [info] prefix", () => {
      const result = executeInWorker('console.info("info message")');
      expect(result.status).toBe("success");
      expect(result.output[0]).toBe("[info] info message");
    });

    it("should format various data types correctly", () => {
      const result = executeInWorker(
        "console.log(42); console.log(true); console.log(null); console.log(undefined)"
      );
      expect(result.output).toEqual(["42", "true", "null", "undefined"]);
    });

    it("should format objects as JSON", () => {
      const result = executeInWorker('console.log({name: "test", value: 42})');
      expect(result.output[0]).toBe('{"name":"test","value":42}');
    });

    it("should format arrays as JSON", () => {
      const result = executeInWorker("console.log([1, 2, 3])");
      expect(result.output[0]).toBe("[1,2,3]");
    });

    it("should join multiple arguments with space", () => {
      const result = executeInWorker('console.log("hello", "world", 42)');
      expect(result.output[0]).toBe("hello world 42");
    });
  });

  describe("no output indication (Requirement 3.4)", () => {
    it("should report no output when code produces nothing", () => {
      const result = executeInWorker("const x = 5;");
      expect(result.status).toBe("success");
      expect(result.output).toEqual(["// No output"]);
      expect(result.lineCount).toBe(0);
    });
  });

  describe("runtime error handling (Requirement 3.5)", () => {
    it("should catch and report ReferenceError", () => {
      const result = executeInWorker("undefinedVariable.property");
      expect(result.status).toBe("error");
      expect(result.error).toBeDefined();
      expect(result.error!.type).toBe("ReferenceError");
      expect(result.error!.message).toContain("undefinedVariable");
    });

    it("should catch and report TypeError", () => {
      const result = executeInWorker("null.property");
      expect(result.status).toBe("error");
      expect(result.error).toBeDefined();
      expect(result.error!.type).toBe("TypeError");
    });

    it("should catch and report SyntaxError", () => {
      const result = executeInWorker("function(");
      expect(result.status).toBe("error");
      expect(result.error).toBeDefined();
      expect(result.error!.type).toBe("SyntaxError");
    });

    it("should preserve output generated before error", () => {
      const result = executeInWorker(
        'console.log("before error"); throw new Error("test error")'
      );
      expect(result.status).toBe("error");
      expect(result.output).toContain("before error");
      expect(result.error!.message).toBe("test error");
    });
  });

  describe("output truncation (Requirement 3.8)", () => {
    it("should truncate output at 1000 lines", () => {
      const code = "for (let i = 0; i < 1500; i++) { console.log(i); }";
      const result = executeInWorker(code);
      expect(result.status).toBe("truncated");
      expect(result.output.length).toBe(1000);
      expect(result.truncated).toBe(true);
      expect(result.lineCount).toBe(1000);
    });

    it("should not truncate at exactly 1000 lines", () => {
      const code = "for (let i = 0; i < 1000; i++) { console.log(i); }";
      const result = executeInWorker(code);
      expect(result.status).toBe("success");
      expect(result.output.length).toBe(1000);
      expect(result.truncated).toBe(false);
      expect(result.lineCount).toBe(1000);
    });
  });

  describe("sandbox isolation (Requirement 3.11)", () => {
    it("should block access to fetch", () => {
      const result = executeInWorker(
        'console.log(typeof fetch); fetch("http://example.com")'
      );
      expect(result.status).toBe("error");
      expect(result.output).toContain("undefined");
    });

    it("should block access to XMLHttpRequest", () => {
      const result = executeInWorker(
        "console.log(typeof XMLHttpRequest)"
      );
      expect(result.output).toContain("undefined");
    });

    it("should block access to WebSocket", () => {
      const result = executeInWorker("console.log(typeof WebSocket)");
      expect(result.output).toContain("undefined");
    });

    it("should block access to localStorage", () => {
      const result = executeInWorker("console.log(typeof localStorage)");
      expect(result.output).toContain("undefined");
    });

    it("should block access to sessionStorage", () => {
      const result = executeInWorker("console.log(typeof sessionStorage)");
      expect(result.output).toContain("undefined");
    });

    it("should block access to document", () => {
      const result = executeInWorker("console.log(typeof document)");
      expect(result.output).toContain("undefined");
    });

    it("should block access to window", () => {
      const result = executeInWorker("console.log(typeof window)");
      expect(result.output).toContain("undefined");
    });

    it("should block access to importScripts", () => {
      const result = executeInWorker("console.log(typeof importScripts)");
      expect(result.output).toContain("undefined");
    });

    it("should block attempts to use fetch", () => {
      const result = executeInWorker(
        'try { fetch("http://evil.com"); } catch(e) { console.log(e.message); }'
      );
      expect(result.status).toBe("success");
      // fetch is undefined so calling it will throw TypeError
      expect(result.output[0]).toContain("fetch");
    });
  });

  describe("execution time measurement", () => {
    it("should report execution time", () => {
      const result = executeInWorker('console.log("test")');
      expect(result.executionTime).toBeGreaterThanOrEqual(0);
      expect(typeof result.executionTime).toBe("number");
    });
  });

  describe("result structure", () => {
    it("should return all required fields for success", () => {
      const result = executeInWorker('console.log("test")');
      expect(result).toHaveProperty("status");
      expect(result).toHaveProperty("output");
      expect(result).toHaveProperty("executionTime");
      expect(result).toHaveProperty("truncated");
      expect(result).toHaveProperty("lineCount");
    });

    it("should return error field for runtime errors", () => {
      const result = executeInWorker("throw new Error('test')");
      expect(result).toHaveProperty("error");
      expect(result.error).toHaveProperty("type");
      expect(result.error).toHaveProperty("message");
    });
  });
});
