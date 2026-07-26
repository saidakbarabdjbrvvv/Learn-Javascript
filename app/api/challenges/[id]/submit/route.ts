/**
 * Challenge Submit API Route
 * POST endpoint — yechimni qabul qilish, test case larda bajarish, natija qaytarish
 * Bo'sh kod submit qilishni reject qiladi (Requirement 6.9)
 * Validates: Requirements 6.2, 6.3, 6.5, 6.6, 6.8, 6.9
 */

import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import prisma from "@/lib/db";
import { evaluateChallenge } from "@/lib/challenge";
import type { ApiResponse, ApiErrorResponse } from "@/types/api";
import type { TestCase, ChallengeSubmissionResult } from "@/types/challenge";

interface SubmitBody {
  code: string;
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
          message: "Mashqni topshirish uchun tizimga kirishingiz kerak",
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

    // 3. Validate: reject empty/blank code (Requirement 6.9)
    if (!body.code || body.code.trim().length === 0) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Yechim kodi talab qilinadi. Bo'sh kod yuborib bo'lmaydi.",
        },
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // 4. Find challenge with test cases
    const challenge = await prisma.challenge.findUnique({
      where: { id },
      select: {
        id: true,
        testCases: {
          orderBy: { orderIndex: "asc" },
          select: {
            id: true,
            input: true,
            expectedOutput: true,
          },
        },
      },
    });

    // 5. If challenge not found, return 404
    if (!challenge) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "NOT_FOUND",
          message: "So'ralgan mashq topilmadi",
        },
      };
      return NextResponse.json(errorResponse, { status: 404 });
    }

    // 6. Execute solution against test cases
    const testCases: TestCase[] = challenge.testCases.map((tc) => ({
      id: tc.id,
      input: tc.input,
      expectedOutput: tc.expectedOutput,
    }));

    const result: ChallengeSubmissionResult = await evaluateChallenge(
      body.code,
      testCases
    );

    // 7. If all test cases pass, update ChallengeProgress (Requirement 6.3)
    if (result.passed) {
      await prisma.challengeProgress.upsert({
        where: {
          userId_challengeId: {
            userId,
            challengeId: id,
          },
        },
        update: {
          passed: true,
          completedAt: new Date(),
        },
        create: {
          userId,
          challengeId: id,
          passed: true,
          completedAt: new Date(),
        },
      });
    }

    // 8. Return ChallengeSubmissionResult
    const successResponse: ApiResponse<ChallengeSubmissionResult> = {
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
