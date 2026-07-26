/**
 * Logout API Route
 * Sessiyani tugatish va cookie tozalash
 * Validates: Requirements 1.5
 */

import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";
import type { ApiResponse, ApiErrorResponse } from "@/types/api";

export async function POST() {
  try {
    await clearSessionCookie();

    const successResponse: ApiResponse<{ message: string }> = {
      success: true,
      data: { message: "Logged out successfully" },
    };
    return NextResponse.json(successResponse, { status: 200 });
  } catch {
    const errorResponse: ApiErrorResponse = {
      success: false,
      error: {
        code: "SERVER_ERROR",
        message: "Tizimdan chiqishda xatolik yuz berdi",
      },
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
