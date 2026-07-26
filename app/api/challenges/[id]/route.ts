/**
 * Challenge API Route
 * GET endpoint — challenge ma'lumotlari (description, starterCode, testCaseCount, hint)
 * Test case input/expectedOutput ni expose qilmaydi!
 * Validates: Requirements 6.1, 6.7
 */

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import type { ApiResponse, ApiErrorResponse } from "@/types/api";
import type { Challenge } from "@/types/challenge";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // 1. Find challenge by ID with test case count
    const challenge = await prisma.challenge.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        starterCode: true,
        hint: true,
        _count: {
          select: { testCases: true },
        },
      },
    });

    // 2. If challenge not found, return 404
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

    // 3. Return challenge data (without actual test case inputs/outputs)
    const data: Challenge = {
      id: challenge.id,
      title: challenge.title,
      description: challenge.description,
      starterCode: challenge.starterCode,
      hint: challenge.hint || undefined,
      testCaseCount: challenge._count.testCases,
    };

    const successResponse: ApiResponse<Challenge> = {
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
