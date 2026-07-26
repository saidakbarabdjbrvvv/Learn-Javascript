/**
 * Quiz Submit API Route
 * POST endpoint — javoblarni qabul qilish, ball hisoblash, natija qaytarish
 * Validates: Requirements 4.3, 4.4, 4.5, 4.8
 */

import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import prisma from "@/lib/db";
import { calculateQuizScore } from "@/lib/quiz";
import type { ApiResponse, ApiErrorResponse } from "@/types/api";
import type { QuizResult, QuizQuestionResult } from "@/types/quiz";

interface SubmitBody {
  answers: { questionId: string; selectedOptionId: string }[];
}

export async function POST(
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
          message: "Viktorinani topshirish uchun tizimga kirishingiz kerak",
        },
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }

    // 2. Parse request body
    let body: SubmitBody;
    try {
      body = await request.json();
    } catch {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Noto'g'ri so'rov formati",
        },
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // 3. Validate body structure
    if (!body.answers || !Array.isArray(body.answers)) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Javoblar ro'yxati talab qilinadi",
        },
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // 4. Find quiz with questions and correct answers
    const quiz = await prisma.quiz.findUnique({
      where: { id },
      select: {
        id: true,
        questions: {
          orderBy: { orderIndex: "asc" },
          select: {
            id: true,
            options: {
              select: {
                id: true,
                isCorrect: true,
              },
            },
          },
        },
      },
    });

    // 5. If quiz not found, return 404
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

    const totalQuestions = quiz.questions.length;

    // 6. Validate: answer count must match question count
    if (body.answers.length !== totalQuestions) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: `Barcha savollarga javob berilishi kerak. ${totalQuestions} ta savol bor, ${body.answers.length} ta javob keldi.`,
        },
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // 7. Validate: each question must have an answer (Requirement 4.8)
    const questionIds = new Set(quiz.questions.map((q) => q.id));
    const answeredQuestionIds = new Set(
      body.answers.map((a) => a.questionId)
    );

    // Check that every question has an answer
    for (const questionId of questionIds) {
      if (!answeredQuestionIds.has(questionId)) {
        const errorResponse: ApiErrorResponse = {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message:
              "Har bir savolga javob tanlanishi kerak. Ba'zi savollar javobsiz qolgan.",
          },
        };
        return NextResponse.json(errorResponse, { status: 400 });
      }
    }

    // 8. Validate: each answer must have a selectedOptionId
    for (const answer of body.answers) {
      if (!answer.questionId || !answer.selectedOptionId) {
        const errorResponse: ApiErrorResponse = {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message:
              "Har bir javobda questionId va selectedOptionId bo'lishi kerak",
          },
        };
        return NextResponse.json(errorResponse, { status: 400 });
      }
    }

    // 9. Calculate results for each question
    const questionResults: QuizQuestionResult[] = [];
    let correctAnswers = 0;

    for (const question of quiz.questions) {
      const answer = body.answers.find(
        (a) => a.questionId === question.id
      );
      const correctOption = question.options.find((o) => o.isCorrect);
      const correctOptionId = correctOption?.id || "";

      const isCorrect = answer?.selectedOptionId === correctOptionId;
      if (isCorrect) {
        correctAnswers++;
      }

      questionResults.push({
        questionId: question.id,
        isCorrect,
        correctOptionId,
        selectedOptionId: answer?.selectedOptionId || "",
      });
    }

    // 10. Calculate score using calculateQuizScore
    const score = calculateQuizScore(correctAnswers, totalQuestions);

    // 11. Save to QuizProgress (upsert - mark as completed with score)
    await prisma.quizProgress.upsert({
      where: {
        userId_quizId: {
          userId,
          quizId: id,
        },
      },
      update: {
        score,
        completed: true,
        completedAt: new Date(),
      },
      create: {
        userId,
        quizId: id,
        score,
        completed: true,
        completedAt: new Date(),
      },
    });

    // 12. Return QuizResult
    const result: QuizResult = {
      score,
      totalQuestions,
      correctAnswers,
      questionResults,
    };

    const successResponse: ApiResponse<QuizResult> = {
      success: true,
      data: result,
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
