/**
 * Lesson and Module type definitions
 * Validates: Requirements 2.1, 2.2, 2.3, 2.6
 */

export interface CodeExample {
  code: string;
  title: string;
}

export interface Lesson {
  id: string;
  slug: string;
  title: string;
  content: string;
  codeExamples: CodeExample[] | null;
  orderIndex: number;
  isPublic: boolean;
  moduleId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  orderIndex: number;
  lessons: Lesson[];
  createdAt: string;
  updatedAt: string;
}

export interface LessonWithModule extends Lesson {
  module: Omit<Module, "lessons">;
}
