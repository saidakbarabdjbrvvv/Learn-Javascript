/**
 * Theme API Route
 * PUT endpoint — tema preferenceni saqlash
 * Authenticated foydalanuvchilar uchun: User.themePreference ga saqlaydi
 * Unauthenticated foydalanuvchilar uchun: success qaytaradi (cookie client tomonida saqlanadi)
 * Validates: Requirements 7.3, 7.5
 */

import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import prisma from "@/lib/db";
import type { ApiResponse, ApiErrorResponse } from "@/types/api";

const VALID_THEMES = ["light", "dark"] as const;
type Theme = (typeof VALID_THEMES)[number];

export async function PUT(request: NextRequest) {
  try {
    // 1. Parse request body
    const body = await request.json();
    const { theme } = body;

    // 2. Validate theme value
    if (!theme || !VALID_THEMES.includes(theme)) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message:
            "Tema qiymati noto'g'ri. Faqat 'light' yoki 'dark' qabul qilinadi.",
        },
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // 3. Check if user is authenticated
    const userId = await getSessionUserId();

    // 4. For authenticated users: save to database
    if (userId) {
      await prisma.user.update({
        where: { id: userId },
        data: { themePreference: theme },
      });
    }

    // 5. Return success (for both authenticated and unauthenticated users)
    const successResponse: ApiResponse<{ theme: Theme }> = {
      success: true,
      data: { theme: theme as Theme },
    };
    return NextResponse.json(successResponse, { status: 200 });
  } catch (error) {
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
