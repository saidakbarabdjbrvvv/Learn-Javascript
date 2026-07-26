/**
 * Progress tracking type definitions
 * Validates: Requirements 5.1, 5.2, 5.3, 5.5, 5.6, 5.7, 5.9
 */

export interface ModuleProgress {
  moduleId: string;
  moduleName: string;
  completionPercentage: number; // 0-100, rounded integer
  totalLessons: number;
  completedLessons: number;
}

export interface UserProgress {
  completedLessons: number;
  completedQuizzes: number;
  passedChallenges: number;
  moduleProgress: ModuleProgress[];
}

export interface ProgressUpdate {
  type: "lesson" | "quiz" | "challenge";
  entityId: string;
  status: "completed" | "passed";
  score?: number; // faqat quiz uchun
  timestamp: string;
}
