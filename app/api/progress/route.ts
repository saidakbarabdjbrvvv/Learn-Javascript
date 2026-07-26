/**
 * Progress API Route
 * GET: Foydalanuvchi progressini qaytarish (completed lessons, quizzes, challenges, module progress)
 * POST: Progress yangilash (lesson complete, quiz score, challenge passed)
 * Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5
 */

import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import prisma from "@/lib/db";
import { calculateModuleCompletion } from "@/lib/progress";
import type { ApiResponse, ApiErrorResponse } from "@/types/api";
import type { UserProgress, ProgressUpdate } from "@/types/progress";

/**
 * GET /api/progress
 * Foydalanuvchi progressini qaytaradi:
 * - completedLessons count
 * - completedQuizzes count
 * - passedChallenges count
 * - moduleProgress (har bir modul uchun completion %)
 * Requirement 5.5: 2 sekund ichida qaytarish
 */
export async function GET() {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Avtorizatsiya talab qilinadi",
        },
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }

    // Parallel queries for performance
    const [completedLessons, completedQuizzes, passedChallenges, modules] =
      await Promise.all([
        prisma.lessonProgress.count({
          where: { userId, completed: true },
        }),
        prisma.quizProgress.count({
          where: { userId, completed: true },
        }),
        prisma.challengeProgress.count({
          where: { userId, passed: true },
        }),
        prisma.module.findMany({
          include: {
            lessons: {
              select: {
                id: true,
                progress: {
                  where: { userId, completed: true },
                  select: { id: true },
                },
              },
            },
          },
          orderBy: { orderIndex: "asc" },
        }),
      ]);

    // Module progress hisoblash (Requirement 5.6, 5.7)
    const moduleProgress = modules.map((module) => ({
      moduleId: module.id,
      moduleName: module.title,
      totalLessons: module.lessons.length,
      completedLessons: module.lessons.filter((l) => l.progress.length > 0)
        .length,
      completionPercentage: calculateModuleCompletion(
        module.lessons.filter((l) => l.progress.length > 0).length,
        module.lessons.length
      ),
    }));

    const data: UserProgress = {
      completedLessons,
      completedQuizzes,
      passedChallenges,
      moduleProgress,
    };

    const successResponse: ApiResponse<UserProgress> = {
      success: true,
      data,
    };
    return NextResponse.json(successResponse, { status: 200 });
  } catch {
    const errorResponse: ApiErrorResponse = {
      success: false,
      error: {
        code: "SERVER_ERROR",
        message: "Serverda xatolik yuz berdi. Iltimos, qayta urinib ko'ring.",
      },
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

/**
 * POST /api/progress
 * Progress yangilash: lesson complete, quiz score, challenge passed
 * Body: { type: "lesson"|"quiz"|"challenge", entityId: string, status: "completed"|"passed", score?: number }
 * Requirements 5.1, 5.2, 5.3, 5.4
 */
export async function POST(request: NextRequest) {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Avtorizatsiya talab qilinadi",
        },
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }

    const body = await request.json();
    const { type, entityId, status, score } = body as ProgressUpdate;

    // Validate required fields
    if (!type || !entityId || !status) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "type, entityId va status maydonlari talab qilinadi",
        },
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // Validate type
    if (!["lesson", "quiz", "challenge"].includes(type)) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "type faqat 'lesson', 'quiz' yoki 'challenge' bo'lishi mumkin",
        },
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // Validate status
    if (!["completed", "passed"].includes(status)) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "status faqat 'completed' yoki 'passed' bo'lishi mumkin",
        },
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    const now = new Date();

    // Progress saqlash — type ga qarab
    switch (type) {
      case "lesson": {
        // Requirement 5.1: Lesson completedAt bilan persist
        await prisma.lessonProgress.upsert({
          where: {
            userId_lessonId: { userId, lessonId: entityId },
          },
          update: {
            completed: true,
            completedAt: now,
          },
          create: {
            userId,
            lessonId: entityId,
            completed: true,
            completedAt: now,
          },
        });
        break;
      }
      case "quiz": {
        // Requirement 5.2: Quiz score va completion persist
        if (score === undefined || score === null) {
          const errorResponse: ApiErrorResponse = {
            success: false,
            error: {
              code: "VALIDATION_ERROR",
              message: "Quiz uchun score talab qilinadi",
            },
          };
          return NextResponse.json(errorResponse, { status: 400 });
        }

        await prisma.quizProgress.upsert({
          where: {
            userId_quizId: { userId, quizId: entityId },
          },
          update: {
            score,
            completed: true,
            completedAt: now,
          },
          create: {
            userId,
            quizId: entityId,
            score,
            completed: true,
            completedAt: now,
          },
        });
        break;
      }
      case "challenge": {
        // Requirement 5.3: Challenge completion persist
        await prisma.challengeProgress.upsert({
          where: {
            userId_challengeId: { userId, challengeId: entityId },
          },
          update: {
            passed: true,
            completedAt: now,
          },
          create: {
            userId,
            challengeId: entityId,
            passed: true,
            completedAt: now,
          },
        });
        break;
      }
    }

    const successResponse: ApiResponse<{ updated: true }> = {
      success: true,
      data: { updated: true },
    };
    return NextResponse.json(successResponse, { status: 200 });
  } catch {
    // Requirement 5.4: Saqlash muvaffaqiyatsiz — xato xabarini qaytarish
    const errorResponse: ApiErrorResponse = {
      success: false,
      error: {
        code: "SERVER_ERROR",
        message:
          "Progress saqlanmadi. Iltimos, qayta urinib ko'ring.",
      },
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
