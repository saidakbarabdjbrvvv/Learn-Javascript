/**
 * Next.js Middleware
 * Auth tekshirish va Rate Limiting
 * Validates: Requirements 1.8, 9.4
 * 
 * MUHIM: Middleware Edge Runtime'da ishlaydi.
 * JWT verify bu yerda qilinMAYDI (jose Edge'da to'liq ishlamaydi).
 * Faqat cookie mavjudligini tekshiradi. Haqiqiy JWT verify route handler'larda.
 */

import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE_NAME = "session-token";

// --- Protected Routes Configuration ---

/** Himoyalangan sahifa yo'llari (page routes) */
const PROTECTED_PAGE_PATHS = ["/dashboard"];

/** Himoyalangan API yo'llari (prefixlar) */
const PROTECTED_API_PREFIXES = [
  "/api/progress",
  "/api/quizzes/", // /api/quizzes/[id]/submit
  "/api/challenges/", // /api/challenges/[id]/submit
];

/** Ommaviy API yo'llari — bu yo'llar auth talab qilmaydi */
const PUBLIC_API_PATHS = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/logout",
  "/api/lessons", // GET - public lessons list
  "/api/theme",
];

// --- Rate Limiting Configuration ---

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

/** In-memory rate limit store: key (IP:bucket) -> entry */
const rateLimitStore = new Map<string, RateLimitEntry>();

/** Login endpoint: 5 requests per 15 minutes */
const LOGIN_RATE_LIMIT = {
  maxRequests: 5,
  windowMs: 15 * 60 * 1000, // 15 daqiqa
};

/** Other API endpoints: 100 requests per minute */
const API_RATE_LIMIT = {
  maxRequests: 100,
  windowMs: 60 * 1000, // 1 daqiqa
};

/** Stale entry larni tozalash intervali (5 daqiqada bir) */
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
let lastCleanup = Date.now();

/**
 * Stale (muddati o'tgan) entry larni map dan tozalash
 * Memory leak oldini olish uchun
 */
function cleanupStaleEntries(): void {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;

  lastCleanup = now;
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetAt) {
      rateLimitStore.delete(key);
    }
  }
}

/**
 * Rate limit tekshirish
 * @returns true agar so'rov ruxsat etilsa, false agar cheklansa
 */
function checkRateLimit(
  key: string,
  config: { maxRequests: number; windowMs: number }
): boolean {
  cleanupStaleEntries();

  const now = Date.now();
  const entry = rateLimitStore.get(key);

  if (!entry || now > entry.resetAt) {
    // Yangi oyna boshlash
    rateLimitStore.set(key, {
      count: 1,
      resetAt: now + config.windowMs,
    });
    return true;
  }

  if (entry.count >= config.maxRequests) {
    return false;
  }

  entry.count++;
  return true;
}

/**
 * Client IP manzilini olish
 */
function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp;
  }
  return "unknown";
}

/**
 * Yo'l himoyalangan API ekanligini tekshirish
 */
function isProtectedApiRoute(pathname: string): boolean {
  // Ommaviy API yo'llarini tekshirish
  for (const publicPath of PUBLIC_API_PATHS) {
    if (pathname === publicPath || pathname.startsWith(publicPath + "/")) {
      return false;
    }
  }

  // Himoyalangan API prefixlarini tekshirish
  for (const prefix of PROTECTED_API_PREFIXES) {
    if (pathname.startsWith(prefix)) {
      return true;
    }
  }

  return false;
}

/**
 * Yo'l himoyalangan sahifa ekanligini tekshirish
 */
function isProtectedPageRoute(pathname: string): boolean {
  for (const path of PROTECTED_PAGE_PATHS) {
    if (pathname === path || pathname.startsWith(path + "/")) {
      return true;
    }
  }
  return false;
}

// --- Main Middleware ---

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // --- Rate Limiting ---
  if (pathname.startsWith("/api/")) {
    const clientIp = getClientIp(request);

    if (pathname === "/api/auth/login") {
      // Login endpoint: 5 so'rov / 15 daqiqa
      const key = `login:${clientIp}`;
      if (!checkRateLimit(key, LOGIN_RATE_LIMIT)) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "RATE_LIMITED",
              message:
                "So'rovlar soni chegaradan oshdi. Iltimos, keyinroq qayta urinib ko'ring.",
            },
          },
          { status: 429 }
        );
      }
    } else {
      // Boshqa API lar: 100 so'rov / daqiqa
      const key = `api:${clientIp}`;
      if (!checkRateLimit(key, API_RATE_LIMIT)) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "RATE_LIMITED",
              message:
                "So'rovlar soni chegaradan oshdi. Iltimos, keyinroq qayta urinib ko'ring.",
            },
          },
          { status: 429 }
        );
      }
    }
  }

  // --- Auth Protection ---
  const needsAuth =
    isProtectedApiRoute(pathname) || isProtectedPageRoute(pathname);

  if (needsAuth) {
    const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME);

    if (!sessionCookie?.value) {
      // API route uchun 401 JSON qaytarish
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "AUTH_ERROR",
              message: "Avtorizatsiya talab qilinadi",
            },
          },
          { status: 401 }
        );
      }
      // Page route uchun login sahifasiga yo'naltirish
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Cookie mavjud — davom etamiz. Haqiqiy JWT verify route handler'larda qilinadi.
  }

  return NextResponse.next();
}

// --- Matcher Configuration ---
// Faqat himoyalangan API larda va sahifalarda ishlaydi
// /api/auth/* va /api/lessons va /api/theme kabi public route lar chiqarilgan
export const config = {
  matcher: [
    "/api/progress/:path*",
    "/api/quizzes/:path*",
    "/api/challenges/:path*",
    "/dashboard/:path*",
  ],
};
