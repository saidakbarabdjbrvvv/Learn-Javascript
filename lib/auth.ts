/**
 * Auth utility funksiyalari
 * Password hashing, JWT session token yaratish, cookie boshqarish
 * Validates: Requirements 1.1, 1.3, 1.5
 */

import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const JWT_SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || "default-secret-change-in-production"
);

const SESSION_COOKIE_NAME = "session-token";

/** 7 kun sekundlarda */
const SESSION_MAX_AGE = 7 * 24 * 60 * 60; // 604800 seconds

/**
 * Parolni hash qilish (registration uchun)
 * bcryptjs bilan 12 rounds ishlatiladi
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

/**
 * Parolni tekshirish (login uchun)
 * Kiritilgan parolni saqlangan hash bilan solishtiradi
 */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * JWT session token yaratish
 * jose kutubxonasi ishlatiladi (Edge Runtime da ishlaydi)
 * Token 7 kun amal qiladi
 */
export async function createSessionToken(userId: string): Promise<string> {
  return new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_SECRET);
}

/**
 * JWT tokenni tekshirish va userId qaytarish
 * Agar token yaroqsiz yoki muddati o'tgan bo'lsa null qaytaradi
 */
export async function verifySessionToken(
  token: string
): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return (payload.userId as string) || null;
  } catch {
    return null;
  }
}

/**
 * Session cookie ni o'rnatish
 * httpOnly, secure (production da), sameSite: "lax", path: "/", maxAge: 7 kun
 */
export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

/**
 * Session cookie ni o'qish va foydalanuvchi ID sini qaytarish
 * Cookie ni o'qiydi, JWT ni tekshiradi, va userId yoki null qaytaradi
 */
export async function getSessionUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);

  if (!sessionCookie?.value) {
    return null;
  }

  return verifySessionToken(sessionCookie.value);
}

/**
 * Session cookie ni o'chirish (logout)
 * Cookie ni bo'sh qiymat va maxAge: 0 bilan qayta o'rnatadi
 */
export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
