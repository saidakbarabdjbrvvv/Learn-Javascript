/**
 * Auth "me" API Route
 * GET endpoint — joriy sessiya asosida foydalanuvchi ma'lumotini qaytaradi
 * Client-side auth holatini tiklash uchun ishlatiladi
 * Validates: Requirements 1.3, 1.5
 */

import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import prisma from "@/lib/db";
import type { ApiResponse, ApiErrorResponse } from "@/types/api";
import type { AuthenticatedUser } from "@/types/auth";

export async function GET() {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "AUTH_ERROR",
          message: "Sessiya topilmadi",
        },
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true },
    });

    if (!user) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "AUTH_ERROR",
          message: "Foydalanuvchi topilmadi",
        },
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }

    const successResponse: ApiResponse<AuthenticatedUser> = {
      success: true,
      data: { id: user.id, email: user.email },
    };
    return NextResponse.json(successResponse, { status: 200 });
  } catch {
    const errorResponse: ApiErrorResponse = {
      success: false,
      error: {
        code: "SERVER_ERROR",
        message: "Serverda xatolik yuz berdi",
      },
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
