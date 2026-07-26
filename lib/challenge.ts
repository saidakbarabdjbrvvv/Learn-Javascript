/**
 * Challenge evaluation logic
 * Validates: Requirements 6.2, 6.3, 6.5, 6.6, 6.8
 *
 * Evaluates user-submitted challenge solutions against test cases using the SandboxManager.
 * - For each test case: wraps user code + input, executes in sandbox, compares output
 * - Timeout (5s per test case) marks test case as failed with "timeout" status
 * - Runtime errors mark test case as failed with "error" status and error details
 * - Challenge passes only when ALL test cases pass
 */

import type { TestCase, TestCaseResult, ChallengeSubmissionResult } from "@/types/challenge";
import type { CodeExecutorResult } from "@/workers/code-executor.worker";
import { SandboxManager } from "@/lib/code-runner/sandbox";

/**
 * Evaluates a single test case by executing user code with the given input.
 * Wraps user code so that the function is called with test case input and output is captured via console.log.
 *
 * @param userCode - The user's submitted solution code
 * @param testCase - The test case with input and expected output
 * @param sandbox - SandboxManager instance for code execution
 * @returns TestCaseResult with pass/fail/timeout/error status
 */
export async function evaluateTestCase(
  userCode: string,
  testCase: TestCase,
  sandbox: SandboxManager
): Promise<TestCaseResult> {
  // Build the code to execute: user code + function call with input
  const codeToExecute = buildTestCode(userCode, testCase.input);

  // Execute in sandbox
  const result: CodeExecutorResult = await sandbox.execute(codeToExecute);

  // Handle timeout
  if (result.status === "timeout") {
    return {
      testCaseId: testCase.id,
      status: "timeout",
      input: testCase.input,
      expectedOutput: testCase.expectedOutput,
      error: { type: "TimeoutError", message: "Execution exceeded 5 second time limit" },
    };
  }

  // Handle runtime error
  if (result.status === "error") {
    return {
      testCaseId: testCase.id,
      status: "error",
      input: testCase.input,
      expectedOutput: testCase.expectedOutput,
      producedOutput: result.output.length > 0 ? result.output.join("\n") : undefined,
      error: result.error || { type: "RuntimeError", message: "Unknown runtime error" },
    };
  }

  // Get produced output (join all output lines, trim whitespace)
  const producedOutput = getProducedOutput(result);

  // Compare produced output with expected output (string equality after trimming)
  const passed = producedOutput.trim() === testCase.expectedOutput.trim();

  return {
    testCaseId: testCase.id,
    status: passed ? "pass" : "fail",
    input: testCase.input,
    expectedOutput: testCase.expectedOutput,
    producedOutput,
  };
}

/**
 * Evaluates all test cases for a challenge submission.
 * Challenge is "passed" only when ALL test cases pass.
 *
 * @param userCode - The user's submitted solution code
 * @param testCases - Array of test cases to evaluate against
 * @param sandbox - Optional SandboxManager instance (creates new one if not provided)
 * @returns ChallengeSubmissionResult with overall pass/fail and individual results
 */
export async function evaluateChallenge(
  userCode: string,
  testCases: TestCase[],
  sandbox?: SandboxManager
): Promise<ChallengeSubmissionResult> {
  const sandboxInstance = sandbox || new SandboxManager();
  const results: TestCaseResult[] = [];

  for (const testCase of testCases) {
    const result = await evaluateTestCase(userCode, testCase, sandboxInstance);
    results.push(result);
  }

  // Challenge passes only when ALL test cases pass (Requirement 6.3)
  const passed = results.length > 0 && results.every((r) => r.status === "pass");

  return {
    passed,
    results,
  };
}

/**
 * Builds the code to execute for a test case.
 * The user's code defines a function, and we append a call with the test case input.
 * The function should output via console.log or return a value.
 *
 * Strategy: The user code is expected to define a `solution` function (or the last function defined).
 * We call it with the parsed input and log the result.
 *
 * @param userCode - The user's function code
 * @param input - The test case input (could be arguments as a string like "1, 2" or "[1,2,3]")
 * @returns Complete code string ready for sandbox execution
 */
export function buildTestCode(userCode: string, input: string): string {
  // The user code should define a function called `solution`.
  // We wrap it with a call that passes the input and logs the result.
  return `${userCode}

// --- Challenge test runner ---
const __result = solution(${input});
if (__result !== undefined) {
  console.log(__result);
}`;
}

/**
 * Extracts the produced output from a CodeExecutorResult.
 * Joins output lines and trims whitespace.
 * Filters out the "// No output" placeholder.
 *
 * @param result - The code execution result
 * @returns Trimmed string of produced output
 */
export function getProducedOutput(result: CodeExecutorResult): string {
  if (result.output.length === 0) {
    return "";
  }

  // Filter out the "// No output" placeholder that the worker adds
  const lines = result.output.filter((line) => line !== "// No output");

  return lines.join("\n").trim();
}
