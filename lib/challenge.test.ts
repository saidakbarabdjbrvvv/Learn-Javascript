/**
 * Challenge evaluation logic unit tests
 * Validates: Requirements 6.2, 6.3, 6.5, 6.6, 6.8
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import type { TestCase } from "@/types/challenge";
import type { CodeExecutorResult } from "@/workers/code-executor.worker";

// Mock the SandboxManager
vi.mock("@/lib/code-runner/sandbox", () => ({
  SandboxManager: vi.fn().mockImplementation(() => ({
    execute: vi.fn(),
    terminate: vi.fn(),
  })),
}));

import {
  evaluateTestCase,
  evaluateChallenge,
  buildTestCode,
  getProducedOutput,
} from "./challenge";
import { SandboxManager } from "@/lib/code-runner/sandbox";

function createTestCase(overrides: Partial<TestCase> = {}): TestCase {
  return {
    id: "tc-1",
    input: "5",
    expectedOutput: "10",
    ...overrides,
  };
}

function createSuccessResult(output: string[]): CodeExecutorResult {
  return {
    status: "success",
    output,
    executionTime: 50,
    truncated: false,
    lineCount: output.length,
  };
}

function createErrorResult(type: string, message: string): CodeExecutorResult {
  return {
    status: "error",
    output: [],
    error: { type, message },
    executionTime: 20,
    truncated: false,
    lineCount: 0,
  };
}

function createTimeoutResult(): CodeExecutorResult {
  return {
    status: "timeout",
    output: [],
    executionTime: 5000,
    truncated: false,
    lineCount: 0,
  };
}

describe("buildTestCode", () => {
  it("appends function call with input to user code", () => {
    const userCode = "function solution(n) { return n * 2; }";
    const input = "5";
    const result = buildTestCode(userCode, input);

    expect(result).toContain(userCode);
    expect(result).toContain("solution(5)");
    expect(result).toContain("console.log(__result)");
  });

  it("handles array input", () => {
    const userCode = "function solution(arr) { return arr.length; }";
    const input = "[1, 2, 3]";
    const result = buildTestCode(userCode, input);

    expect(result).toContain("solution([1, 2, 3])");
  });

  it("handles multiple arguments", () => {
    const userCode = "function solution(a, b) { return a + b; }";
    const input = "3, 7";
    const result = buildTestCode(userCode, input);

    expect(result).toContain("solution(3, 7)");
  });

  it("handles string input", () => {
    const userCode = 'function solution(s) { return s.toUpperCase(); }';
    const input = '"hello"';
    const result = buildTestCode(userCode, input);

    expect(result).toContain('solution("hello")');
  });
});

describe("getProducedOutput", () => {
  it("joins output lines and trims", () => {
    const result = createSuccessResult(["hello", "world"]);
    expect(getProducedOutput(result)).toBe("hello\nworld");
  });

  it("returns empty string for empty output", () => {
    const result = createSuccessResult([]);
    expect(getProducedOutput(result)).toBe("");
  });

  it("filters out '// No output' placeholder", () => {
    const result: CodeExecutorResult = {
      status: "success",
      output: ["// No output"],
      executionTime: 10,
      truncated: false,
      lineCount: 0,
    };
    expect(getProducedOutput(result)).toBe("");
  });

  it("trims whitespace from result", () => {
    const result = createSuccessResult(["  10  "]);
    expect(getProducedOutput(result)).toBe("10");
  });
});

describe("evaluateTestCase", () => {
  let mockSandbox: { execute: ReturnType<typeof vi.fn>; terminate: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    vi.clearAllMocks();
    mockSandbox = {
      execute: vi.fn(),
      terminate: vi.fn(),
    };
  });

  it("returns 'pass' when produced output matches expected output (Requirement 6.2)", async () => {
    mockSandbox.execute.mockResolvedValue(createSuccessResult(["10"]));
    const testCase = createTestCase({ expectedOutput: "10" });

    const result = await evaluateTestCase(
      "function solution(n) { return n * 2; }",
      testCase,
      mockSandbox as unknown as SandboxManager
    );

    expect(result.status).toBe("pass");
    expect(result.testCaseId).toBe("tc-1");
    expect(result.input).toBe("5");
    expect(result.expectedOutput).toBe("10");
    expect(result.producedOutput).toBe("10");
  });

  it("returns 'fail' when produced output does not match expected (Requirement 6.2)", async () => {
    mockSandbox.execute.mockResolvedValue(createSuccessResult(["15"]));
    const testCase = createTestCase({ expectedOutput: "10" });

    const result = await evaluateTestCase(
      "function solution(n) { return n * 3; }",
      testCase,
      mockSandbox as unknown as SandboxManager
    );

    expect(result.status).toBe("fail");
    expect(result.producedOutput).toBe("15");
    expect(result.expectedOutput).toBe("10");
  });

  it("includes input, expected and produced output for failing test case (Requirement 6.5)", async () => {
    mockSandbox.execute.mockResolvedValue(createSuccessResult(["wrong"]));
    const testCase = createTestCase({
      input: "42",
      expectedOutput: "84",
    });

    const result = await evaluateTestCase(
      "function solution(n) { return n; }",
      testCase,
      mockSandbox as unknown as SandboxManager
    );

    expect(result.status).toBe("fail");
    expect(result.input).toBe("42");
    expect(result.expectedOutput).toBe("84");
    expect(result.producedOutput).toBe("wrong");
  });

  it("returns 'timeout' when execution times out (Requirement 6.6)", async () => {
    mockSandbox.execute.mockResolvedValue(createTimeoutResult());
    const testCase = createTestCase();

    const result = await evaluateTestCase(
      "function solution(n) { while(true) {} }",
      testCase,
      mockSandbox as unknown as SandboxManager
    );

    expect(result.status).toBe("timeout");
    expect(result.error).toBeDefined();
    expect(result.error!.type).toBe("TimeoutError");
    expect(result.error!.message).toContain("5 second");
  });

  it("returns 'error' with error details for runtime errors (Requirement 6.8)", async () => {
    mockSandbox.execute.mockResolvedValue(
      createErrorResult("TypeError", "Cannot read property 'x' of undefined")
    );
    const testCase = createTestCase();

    const result = await evaluateTestCase(
      "function solution(n) { return n.x.y; }",
      testCase,
      mockSandbox as unknown as SandboxManager
    );

    expect(result.status).toBe("error");
    expect(result.error).toBeDefined();
    expect(result.error!.type).toBe("TypeError");
    expect(result.error!.message).toBe("Cannot read property 'x' of undefined");
  });

  it("handles unknown runtime error with default message", async () => {
    const errorResult: CodeExecutorResult = {
      status: "error",
      output: [],
      executionTime: 20,
      truncated: false,
      lineCount: 0,
    };
    mockSandbox.execute.mockResolvedValue(errorResult);
    const testCase = createTestCase();

    const result = await evaluateTestCase(
      "bad code",
      testCase,
      mockSandbox as unknown as SandboxManager
    );

    expect(result.status).toBe("error");
    expect(result.error!.type).toBe("RuntimeError");
    expect(result.error!.message).toBe("Unknown runtime error");
  });

  it("trims both produced and expected output for comparison", async () => {
    mockSandbox.execute.mockResolvedValue(createSuccessResult(["  10  "]));
    const testCase = createTestCase({ expectedOutput: "  10  " });

    const result = await evaluateTestCase(
      "function solution(n) { return n * 2; }",
      testCase,
      mockSandbox as unknown as SandboxManager
    );

    expect(result.status).toBe("pass");
  });
});

describe("evaluateChallenge", () => {
  let mockSandbox: { execute: ReturnType<typeof vi.fn>; terminate: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    vi.clearAllMocks();
    mockSandbox = {
      execute: vi.fn(),
      terminate: vi.fn(),
    };
  });

  it("returns passed=true when ALL test cases pass (Requirement 6.3)", async () => {
    mockSandbox.execute.mockResolvedValue(createSuccessResult(["10"]));
    const testCases: TestCase[] = [
      createTestCase({ id: "tc-1", input: "5", expectedOutput: "10" }),
      createTestCase({ id: "tc-2", input: "5", expectedOutput: "10" }),
      createTestCase({ id: "tc-3", input: "5", expectedOutput: "10" }),
    ];

    const result = await evaluateChallenge(
      "function solution(n) { return n * 2; }",
      testCases,
      mockSandbox as unknown as SandboxManager
    );

    expect(result.passed).toBe(true);
    expect(result.results).toHaveLength(3);
    expect(result.results.every((r) => r.status === "pass")).toBe(true);
  });

  it("returns passed=false when at least one test case fails (Requirement 6.3)", async () => {
    mockSandbox.execute
      .mockResolvedValueOnce(createSuccessResult(["10"]))
      .mockResolvedValueOnce(createSuccessResult(["wrong"]));

    const testCases: TestCase[] = [
      createTestCase({ id: "tc-1", input: "5", expectedOutput: "10" }),
      createTestCase({ id: "tc-2", input: "3", expectedOutput: "6" }),
    ];

    const result = await evaluateChallenge(
      "function solution(n) { return n * 2; }",
      testCases,
      mockSandbox as unknown as SandboxManager
    );

    expect(result.passed).toBe(false);
    expect(result.results[0].status).toBe("pass");
    expect(result.results[1].status).toBe("fail");
  });

  it("returns passed=false when a test case times out", async () => {
    mockSandbox.execute
      .mockResolvedValueOnce(createSuccessResult(["10"]))
      .mockResolvedValueOnce(createTimeoutResult());

    const testCases: TestCase[] = [
      createTestCase({ id: "tc-1", input: "5", expectedOutput: "10" }),
      createTestCase({ id: "tc-2", input: "3", expectedOutput: "6" }),
    ];

    const result = await evaluateChallenge(
      "function solution(n) { while(true) {} }",
      testCases,
      mockSandbox as unknown as SandboxManager
    );

    expect(result.passed).toBe(false);
    expect(result.results[1].status).toBe("timeout");
  });

  it("returns passed=false when a test case has a runtime error", async () => {
    mockSandbox.execute
      .mockResolvedValueOnce(createSuccessResult(["10"]))
      .mockResolvedValueOnce(
        createErrorResult("ReferenceError", "x is not defined")
      );

    const testCases: TestCase[] = [
      createTestCase({ id: "tc-1", input: "5", expectedOutput: "10" }),
      createTestCase({ id: "tc-2", input: "3", expectedOutput: "6" }),
    ];

    const result = await evaluateChallenge(
      "function solution(n) { return x; }",
      testCases,
      mockSandbox as unknown as SandboxManager
    );

    expect(result.passed).toBe(false);
    expect(result.results[1].status).toBe("error");
    expect(result.results[1].error!.type).toBe("ReferenceError");
  });

  it("returns passed=false for empty test cases array", async () => {
    const result = await evaluateChallenge(
      "function solution(n) { return n; }",
      [],
      mockSandbox as unknown as SandboxManager
    );

    expect(result.passed).toBe(false);
    expect(result.results).toHaveLength(0);
  });

  it("evaluates all test cases and includes details for each", async () => {
    mockSandbox.execute
      .mockResolvedValueOnce(createSuccessResult(["2"]))
      .mockResolvedValueOnce(createSuccessResult(["4"]))
      .mockResolvedValueOnce(createSuccessResult(["6"]));

    const testCases: TestCase[] = [
      createTestCase({ id: "tc-1", input: "1", expectedOutput: "2" }),
      createTestCase({ id: "tc-2", input: "2", expectedOutput: "4" }),
      createTestCase({ id: "tc-3", input: "3", expectedOutput: "6" }),
    ];

    const result = await evaluateChallenge(
      "function solution(n) { return n * 2; }",
      testCases,
      mockSandbox as unknown as SandboxManager
    );

    expect(result.passed).toBe(true);
    expect(result.results).toHaveLength(3);
    result.results.forEach((r, i) => {
      expect(r.testCaseId).toBe(`tc-${i + 1}`);
      expect(r.input).toBe(testCases[i].input);
      expect(r.expectedOutput).toBe(testCases[i].expectedOutput);
    });
  });

  it("creates its own SandboxManager if none provided", async () => {
    // This test verifies the function works without passing a sandbox
    // Since we mocked SandboxManager, the default instance will be a mock
    const MockedSandboxManager = vi.mocked(SandboxManager);
    MockedSandboxManager.mockImplementation(() => ({
      execute: vi.fn().mockResolvedValue(createSuccessResult(["10"])),
      terminate: vi.fn(),
    }) as unknown as SandboxManager);

    const testCases: TestCase[] = [
      createTestCase({ id: "tc-1", input: "5", expectedOutput: "10" }),
    ];

    const result = await evaluateChallenge(
      "function solution(n) { return n * 2; }",
      testCases
    );

    expect(result.passed).toBe(true);
  });
});
