/**
 * Challenge type definitions
 * Validates: Requirements 6.1, 6.2, 6.3, 6.5, 6.8
 */

export interface Challenge {
  id: string;
  title: string;
  description: string;
  starterCode: string;
  hint?: string;
  testCaseCount: number;
}

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
}

export interface TestCaseResult {
  testCaseId: string;
  status: "pass" | "fail" | "timeout" | "error";
  input: string;
  expectedOutput: string;
  producedOutput?: string;
  error?: { type: string; message: string };
}

export interface ChallengeSubmissionResult {
  passed: boolean;
  results: TestCaseResult[];
}
