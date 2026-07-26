/**
 * Quiz API Route
 * GET endpoint — quiz savollari (orderIndex tartibda)
 * Authenticated foydalanuvchilar uchun
 * isCorrect maydonini client ga bermaydi!
 * Validates: Requirements 4.1, 4.2
 */

import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import prisma from "@/lib/db";
import type { ApiResponse, ApiErrorResponse } from "@/types/api";

interface QuizOptionResponse {
  id: string;
  text: string;
}

interface QuizQuestionResponse {
  id: string;
  text: string;
  orderIndex: number;
  options: QuizOptionResponse[];
}

interface QuizResponse {
  id: string;
  title: string;
  questions: QuizQuestionResponse[];
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // 1. Authenticate user
    const userId = await getSessionUserId();
    if (!userId) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "AUTH_ERROR",
          message: "Viktorinaga kirish uchun tizimga kirishingiz kerak",
        },
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }

    // 2. Find quiz by ID with questions ordered by orderIndex
    const quiz = await prisma.quiz.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        questions: {
          orderBy: { orderIndex: "asc" },
          select: {
            id: true,
            text: true,
            orderIndex: true,
            options: {
              select: {
                id: true,
                text: true,
                // isCorrect ni tanlaMASLIK kerak — client ga bermaydi!
              },
            },
          },
        },
      },
    });

    // 3. If quiz not found, return 404
    if (!quiz) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "NOT_FOUND",
          message: "So'ralgan viktorina topilmadi",
        },
      };
      return NextResponse.json(errorResponse, { status: 404 });
    }

    // 4. Return quiz data (without isCorrect)
    const data: QuizResponse = {
      id: quiz.id,
      title: quiz.title,
      questions: quiz.questions.map((q) => ({
        id: q.id,
        text: q.text,
        orderIndex: q.orderIndex,
        options: q.options.map((o) => ({
          id: o.id,
          text: o.text,
        })),
      })),
    };

    const successResponse: ApiResponse<QuizResponse> = {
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
