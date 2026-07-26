/**
 * Login API Route
 * Foydalanuvchini tizimga kiritish (credentials tekshirish, sessiya yaratish, login attempt loglash)
 * Rate limiting: 5 urinish / 15 daqiqa / bitta email — hisobni 15 daqiqa qulflash
 * Validates: Requirements 1.3, 1.4, 1.8
 */

import { NextRequest, NextResponse } from "next/server";
import { validateLogin } from "@/lib/validators";
import { verifyPassword, createSessionToken, setSessionCookie } from "@/lib/auth";
import prisma from "@/lib/db";
import type { ApiResponse, ApiErrorResponse } from "@/types/api";
import type { AuthenticatedUser } from "@/types/auth";

/** 15 daqiqa millisekund da */
const LOCK_WINDOW_MS = 15 * 60 * 1000;
/** Maksimal muvaffaqiyatsiz urinishlar soni */
const MAX_FAILED_ATTEMPTS = 5;

export async function POST(request: NextRequest) {
  try {
    // 1. Parse body
    const body = await request.json();
    const { email, password } = body;

    // 2. Validate email/password format using validateLogin
    const validation = validateLogin(email ?? "", password ?? "");
    if (!validation.valid) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: validation.errors.map((e) => e.message).join(", "),
        },
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // 3. Find user by email
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    // If user not found — return generic auth error (prevent email enumeration)
    if (!user) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "AUTH_ERROR",
          message: "Login ma'lumotlari noto'g'ri",
        },
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }

    // 4. Check if account is locked (5 failed attempts in 15 min window)
    const fifteenMinutesAgo = new Date(Date.now() - LOCK_WINDOW_MS);
    const failedAttempts = await prisma.loginAttempt.count({
      where: {
        userId: user.id,
        success: false,
        createdAt: { gte: fifteenMinutesAgo },
      },
    });

    if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "ACCOUNT_LOCKED",
          message:
            "Hisob vaqtincha qulflangan. 15 daqiqadan keyin qayta urinib ko'ring",
        },
      };
      return NextResponse.json(errorResponse, { status: 429 });
    }

    // 5. Verify password
    const isPasswordValid = await verifyPassword(password, user.passwordHash);

    // 6. Log login attempt (success or failure) in LoginAttempt table
    await prisma.loginAttempt.create({
      data: {
        userId: user.id,
        success: isPasswordValid,
      },
    });

    // 7. If password invalid, return 401
    if (!isPasswordValid) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "AUTH_ERROR",
          message: "Login ma'lumotlari noto'g'ri",
        },
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }

    // 8. If valid, create session token, set cookie, return user data
    const token = await createSessionToken(user.id);
    await setSessionCookie(token);

    const successResponse: ApiResponse<AuthenticatedUser> = {
      success: true,
      data: {
        id: user.id,
        email: user.email,
        themePreference: user.themePreference ?? undefined,
      },
    };
    return NextResponse.json(successResponse, { status: 200 });
  } catch (error) {
    // Server error — 500 with generic message (no internal details)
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
