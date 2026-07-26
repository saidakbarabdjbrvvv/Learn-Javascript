/**
 * Quiz type definitions
 * Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5
 */

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface QuizQuestion {
  id: string;
  text: string;
  options: QuizOption[];
  orderIndex: number;
}

export interface Quiz {
  id: string;
  title: string;
  lessonId: string;
  questions: QuizQuestion[];
  createdAt: string;
  updatedAt: string;
}

export interface QuizSubmission {
  quizId: string;
  answers: { questionId: string; selectedOptionId: string }[];
}

export interface QuizQuestionResult {
  questionId: string;
  isCorrect: boolean;
  correctOptionId: string;
  selectedOptionId: string;
}

export interface QuizResult {
  score: number; // 0-100, rounded integer
  totalQuestions: number;
  correctAnswers: number;
  questionResults: QuizQuestionResult[];
}
