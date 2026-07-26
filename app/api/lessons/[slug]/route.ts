/**
 * Single Lesson API Route
 * GET endpoint — bitta dars kontenti (slug bo'yicha)
 * Authenticated foydalanuvchilar uchun: barcha darslar + completion status
 * Guest foydalanuvchilar uchun: faqat isPublic: true darslar
 * Validates: Requirements 2.3, 2.4, 2.6, 1.6
 */

import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import prisma from "@/lib/db";
import type { ApiResponse, ApiErrorResponse } from "@/types/api";

interface LessonDetail {
  id: string;
  slug: string;
  title: string;
  content: string;
  codeExamples: unknown;
  orderIndex: number;
  moduleId: string;
  completed?: boolean;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // 1. Check if user is authenticated
    const userId = await getSessionUserId();

    // 2. Find lesson by slug
    const lesson = await prisma.lesson.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
        title: true,
        content: true,
        codeExamples: true,
        orderIndex: true,
        moduleId: true,
        isPublic: true,
      },
    });

    // 3. If lesson doesn't exist, return 404
    if (!lesson) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "NOT_FOUND",
          message: "So'ralgan dars topilmadi",
        },
      };
      return NextResponse.json(errorResponse, { status: 404 });
    }

    // 4. If lesson is not public and user is guest, return 403
    if (!lesson.isPublic && !userId) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "FORBIDDEN",
          message:
            "Bu darsga kirish uchun tizimga kirishingiz kerak",
        },
      };
      return NextResponse.json(errorResponse, { status: 403 });
    }

    // 5. Build response
    const data: LessonDetail = {
      id: lesson.id,
      slug: lesson.slug,
      title: lesson.title,
      content: lesson.content,
      codeExamples: lesson.codeExamples,
      orderIndex: lesson.orderIndex,
      moduleId: lesson.moduleId,
    };

    // 6. If authenticated, include completion status
    if (userId) {
      const progress = await prisma.lessonProgress.findUnique({
        where: {
          userId_lessonId: {
            userId,
            lessonId: lesson.id,
          },
        },
        select: { completed: true },
      });
      data.completed = progress?.completed ?? false;
    }

    const successResponse: ApiResponse<LessonDetail> = {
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
