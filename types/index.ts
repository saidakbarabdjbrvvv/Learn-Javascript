/**
 * Centralized type exports for the JavaScript Learning Platform
 */

export type { AuthenticatedUser, LoginCredentials, RegisterCredentials, AuthState } from "./auth";
export type { Module, Lesson, CodeExample, LessonWithModule } from "./lesson";
export type { Quiz, QuizQuestion, QuizOption, QuizSubmission, QuizQuestionResult, QuizResult } from "./quiz";
export type { Challenge, TestCase, TestCaseResult, ChallengeSubmissionResult } from "./challenge";
export type { UserProgress, ModuleProgress, ProgressUpdate } from "./progress";
export type { ApiResponse, ApiErrorResponse, ApiResult } from "./api";
