/**
 * Register API Route
 * Yangi foydalanuvchi hisobi yaratish
 * Validates: Requirements 1.1, 1.2, 1.7
 */

import { NextRequest, NextResponse } from "next/server";
import { validateRegistration } from "@/lib/validators";
import { hashPassword, createSessionToken, setSessionCookie } from "@/lib/auth";
import prisma from "@/lib/db";
import type { ApiResponse, ApiErrorResponse } from "@/types/api";
import type { AuthenticatedUser } from "@/types/auth";

export async function POST(request: NextRequest) {
  try {
    // 1. Parse body
    const body = await request.json();
    const { email, password } = body;

    // 2. Validate email/password using validateRegistration
    const validation = validateRegistration(email ?? "", password ?? "");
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

    // 3. Check if email already exists in database
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (existingUser) {
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: {
          code: "DUPLICATE_EMAIL",
          message: "Bu email allaqachon ro'yxatdan o'tgan",
        },
      };
      return NextResponse.json(errorResponse, { status: 409 });
    }

    // 4. Hash password and create user
    const hashedPassword = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase().trim(),
        passwordHash: hashedPassword,
      },
    });

    // 5. Create session token and set cookie
    const token = await createSessionToken(user.id);
    await setSessionCookie(token);

    // 6. Return success response with user data (id, email)
    const successResponse: ApiResponse<AuthenticatedUser> = {
      success: true,
      data: {
        id: user.id,
        email: user.email,
      },
    };
    return NextResponse.json(successResponse, { status: 201 });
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
