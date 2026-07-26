/**
 * Progress Sync API Route
 * POST: Guest progress ni authenticated user progress bilan merge qilish
 * Validates: Requirements 5.9
 */

import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import prisma from "@/lib/db";
import { mergeGuestProgress } from "@/lib/progress";
import type { ApiResponse, ApiErrorResponse } from "@/types/api";
import type { ProgressUpdate } from "@/types/progress";

/**
 * POST /api/progress/sync
 * Guest session progress ni authenticated user progress bilan birlashtirish
 * Body: { updates: ProgressUpdate[] }
 * Requirement 5.9: Union strategiya — har ikkala manbadagi completed element saqlanadi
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
    const { updates } = body as { updates: ProgressUpdate[] };

    // Validate updates array
    if (!updates || !Array.isArray(updates)) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "updates massivi talab qilinadi",
        },
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // Mavjud persisted progressni olish
    const [lessonProgress, quizProgress, challengeProgress] = await Promise.all(
      [
        prisma.lessonProgress.findMany({
          where: { userId, completed: true },
          select: { lessonId: true, completedAt: true },
        }),
        prisma.quizProgress.findMany({
          where: { userId, completed: true },
          select: { quizId: true, score: true, completedAt: true },
        }),
        prisma.challengeProgress.findMany({
          where: { userId, passed: true },
          select: { challengeId: true, completedAt: true },
        }),
      ]
    );

    // Persisted progressni ProgressUpdate[] formatiga o'tkazish
    const persistedProgress: ProgressUpdate[] = [
      ...lessonProgress.map((lp) => ({
        type: "lesson" as const,
        entityId: lp.lessonId,
        status: "completed" as const,
        timestamp: (lp.completedAt ?? new Date()).toISOString(),
      })),
      ...quizProgress.map((qp) => ({
        type: "quiz" as const,
        entityId: qp.quizId,
        status: "completed" as const,
        score: qp.score,
        timestamp: (qp.completedAt ?? new Date()).toISOString(),
      })),
      ...challengeProgress.map((cp) => ({
        type: "challenge" as const,
        entityId: cp.challengeId,
        status: "passed" as const,
        timestamp: (cp.completedAt ?? new Date()).toISOString(),
      })),
    ];

    // Merge qilish (union strategiya)
    const merged = mergeGuestProgress(updates, persistedProgress);

    // Merged natijani bazaga yozish
    const now = new Date();

    for (const item of merged) {
      const completedAt = item.timestamp ? new Date(item.timestamp) : now;

      switch (item.type) {
        case "lesson": {
          await prisma.lessonProgress.upsert({
            where: {
              userId_lessonId: { userId, lessonId: item.entityId },
            },
            update: {
              completed: true,
              completedAt,
            },
            create: {
              userId,
              lessonId: item.entityId,
              completed: true,
              completedAt,
            },
          });
          break;
        }
        case "quiz": {
          await prisma.quizProgress.upsert({
            where: {
              userId_quizId: { userId, quizId: item.entityId },
            },
            update: {
              score: item.score ?? 0,
              completed: true,
              completedAt,
            },
            create: {
              userId,
              quizId: item.entityId,
              score: item.score ?? 0,
              completed: true,
              completedAt,
            },
          });
          break;
        }
        case "challenge": {
          await prisma.challengeProgress.upsert({
            where: {
              userId_challengeId: { userId, challengeId: item.entityId },
            },
            update: {
              passed: true,
              completedAt,
            },
            create: {
              userId,
              challengeId: item.entityId,
              passed: true,
              completedAt,
            },
          });
          break;
        }
      }
    }

    const successResponse: ApiResponse<{ merged: number }> = {
      success: true,
      data: { merged: merged.length },
    };
    return NextResponse.json(successResponse, { status: 200 });
  } catch {
    // Requirement 5.4: Saqlash muvaffaqiyatsiz bo'lsa xato xabarini qaytarish
    const errorResponse: ApiErrorResponse = {
      success: false,
      error: {
        code: "SERVER_ERROR",
        message:
          "Progress sinxronizatsiya qilinmadi. Iltimos, qayta urinib ko'ring.",
      },
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
