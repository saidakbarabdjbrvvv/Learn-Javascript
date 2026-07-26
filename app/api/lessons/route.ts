/**
 * Lessons API Route
 * GET endpoint — barcha modullar va darslar ro'yxati (orderIndex bo'yicha saralash)
 * Authenticated foydalanuvchilar uchun: barcha darslar + completion status
 * Guest foydalanuvchilar uchun: faqat isPublic: true darslar
 * Validates: Requirements 2.1, 2.2, 2.3, 1.6
 */

import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import prisma from "@/lib/db";
import type { ApiResponse, ApiErrorResponse } from "@/types/api";

interface LessonItem {
  id: string;
  slug: string;
  title: string;
  orderIndex: number;
  isPublic: boolean;
  completed?: boolean;
}

interface ModuleItem {
  id: string;
  title: string;
  description: string;
  orderIndex: number;
  lessons: LessonItem[];
}

export async function GET() {
  try {
    // 1. Check if user is authenticated
    const userId = await getSessionUserId();

    // 2. Fetch all modules with lessons, sorted by orderIndex
    const modules = await prisma.module.findMany({
      orderBy: { orderIndex: "asc" },
      include: {
        lessons: {
          orderBy: { orderIndex: "asc" },
          select: {
            id: true,
            slug: true,
            title: true,
            orderIndex: true,
            isPublic: true,
          },
        },
      },
    });

    // 3. If authenticated, fetch user's lesson progress
    let completedLessonIds: Set<string> = new Set();
    if (userId) {
      const progress = await prisma.lessonProgress.findMany({
        where: { userId, completed: true },
        select: { lessonId: true },
      });
      completedLessonIds = new Set(progress.map((p) => p.lessonId));
    }

    // 4. Build response — filter lessons for guests, add completion for auth users
    const data: ModuleItem[] = modules.map((module) => {
      const lessons: LessonItem[] = module.lessons
        .filter((lesson) => {
          // Guest users only see public lessons
          if (!userId) return lesson.isPublic;
          // Authenticated users see all lessons
          return true;
        })
        .map((lesson) => {
          const item: LessonItem = {
            id: lesson.id,
            slug: lesson.slug,
            title: lesson.title,
            orderIndex: lesson.orderIndex,
            isPublic: lesson.isPublic,
          };
          // Add completion status for authenticated users
          if (userId) {
            item.completed = completedLessonIds.has(lesson.id);
          }
          return item;
        });

      return {
        id: module.id,
        title: module.title,
        description: module.description,
        orderIndex: module.orderIndex,
        lessons,
      };
    });

    const successResponse: ApiResponse<ModuleItem[]> = {
      success: true,
      data,
    };
    return NextResponse.json(successResponse, { status: 200 });
  } catch {
    // Server error — 500 with generic message (no internal details exposed)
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
