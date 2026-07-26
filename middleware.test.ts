/**
 * Middleware unit tests
 * Auth protection va rate limiting tekshirish
 * Validates: Requirements 1.8, 9.4
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Mock jose jwtVerify
vi.mock("jose", () => ({
  jwtVerify: vi.fn(),
}));

import { jwtVerify } from "jose";
import { middleware } from "./middleware";

function createRequest(
  path: string,
  options?: {
    method?: string;
    cookies?: Record<string, string>;
    headers?: Record<string, string>;
    ip?: string;
  }
): NextRequest {
  const url = `http://localhost:3000${path}`;
  const req = new NextRequest(url, {
    method: options?.method || "GET",
    headers: options?.headers ? new Headers(options.headers) : undefined,
  });

  // Set cookies
  if (options?.cookies) {
    for (const [name, value] of Object.entries(options.cookies)) {
      req.cookies.set(name, value);
    }
  }

  return req;
}

describe("Middleware - Auth Protection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("himoyalangan API ga cookie siz 401 qaytaradi", async () => {
    const req = createRequest("/api/progress");
    const res = await middleware(req);

    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.code).toBe("AUTH_ERROR");
  });

  it("himoyalangan sahifaga cookie siz login ga redirect qiladi", async () => {
    const req = createRequest("/dashboard");
    const res = await middleware(req);

    expect(res.status).toBe(307);
    const location = res.headers.get("location");
    expect(location).toContain("/login");
    expect(location).toContain("callbackUrl=%2Fdashboard");
  });

  it("yaroqsiz token bilan API ga 401 qaytaradi", async () => {
    vi.mocked(jwtVerify).mockRejectedValue(new Error("Invalid token"));

    const req = createRequest("/api/progress", {
      cookies: { "session-token": "invalid-token" },
    });
    const res = await middleware(req);

    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json.error.code).toBe("AUTH_ERROR");
    expect(json.error.message).toBe("Sessiya yaroqsiz yoki muddati tugagan");
  });

  it("yaroqli token bilan himoyalangan route ga ruxsat beradi", async () => {
    vi.mocked(jwtVerify).mockResolvedValue({
      payload: { userId: "user-123" },
      protectedHeader: { alg: "HS256" },
    } as never);

    const req = createRequest("/api/progress", {
      cookies: { "session-token": "valid-token" },
    });
    const res = await middleware(req);

    expect(res.status).toBe(200);
  });

  it("ommaviy API yo'llariga auth talab qilmaydi", async () => {
    const req = createRequest("/api/auth/login", { method: "POST" });
    const res = await middleware(req);

    // 200 yoki redirect emas — faqat rate limit yo'qligini tekshirish
    expect(res.status).not.toBe(401);
  });

  it("/api/lessons GET ga auth talab qilmaydi", async () => {
    const req = createRequest("/api/lessons");
    const res = await middleware(req);

    expect(res.status).toBe(200);
  });

  it("/api/quizzes/[id]/submit ga cookie siz 401 qaytaradi", async () => {
    const req = createRequest("/api/quizzes/quiz-1/submit", {
      method: "POST",
    });
    const res = await middleware(req);

    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json.error.code).toBe("AUTH_ERROR");
  });

  it("/api/challenges/[id]/submit ga cookie siz 401 qaytaradi", async () => {
    const req = createRequest("/api/challenges/ch-1/submit", {
      method: "POST",
    });
    const res = await middleware(req);

    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json.error.code).toBe("AUTH_ERROR");
  });

  it("xato javobda ichki tafsilotlar yo'q (Requirement 9.4)", async () => {
    const req = createRequest("/api/progress");
    const res = await middleware(req);

    const json = await res.json();
    expect(json.error.message).not.toContain("stack");
    expect(json.error.message).not.toContain("Error:");
    expect(json.error.message).not.toContain("SQL");
  });
});

describe("Middleware - Rate Limiting", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("login endpoint uchun 5 ta so'rovdan keyin 429 qaytaradi", async () => {
    // Birinchi 5 ta so'rov muvaffaqiyatli o'tadi
    for (let i = 0; i < 5; i++) {
      const req = createRequest("/api/auth/login", {
        method: "POST",
        headers: { "x-forwarded-for": "192.168.1.100" },
      });
      const res = await middleware(req);
      expect(res.status).not.toBe(429);
    }

    // 6-chi so'rov cheklanadi
    const req = createRequest("/api/auth/login", {
      method: "POST",
      headers: { "x-forwarded-for": "192.168.1.100" },
    });
    const res = await middleware(req);
    expect(res.status).toBe(429);

    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.code).toBe("RATE_LIMITED");
  });

  it("boshqa IP uchun rate limit alohida hisoblanadi", async () => {
    // IP 1 uchun 5 ta so'rov
    for (let i = 0; i < 5; i++) {
      const req = createRequest("/api/auth/login", {
        method: "POST",
        headers: { "x-forwarded-for": "10.0.0.1" },
      });
      await middleware(req);
    }

    // IP 2 uchun hali cheklanmaydi
    const req = createRequest("/api/auth/login", {
      method: "POST",
      headers: { "x-forwarded-for": "10.0.0.2" },
    });
    const res = await middleware(req);
    expect(res.status).not.toBe(429);
  });

  it("rate limit javobda ichki tafsilotlar yo'q (Requirement 9.4)", async () => {
    // 6 ta so'rov yuborish
    for (let i = 0; i < 6; i++) {
      const req = createRequest("/api/auth/login", {
        method: "POST",
        headers: { "x-forwarded-for": "172.16.0.1" },
      });
      await middleware(req);
    }

    const req = createRequest("/api/auth/login", {
      method: "POST",
      headers: { "x-forwarded-for": "172.16.0.1" },
    });
    const res = await middleware(req);
    const json = await res.json();

    expect(json.error.message).not.toContain("IP");
    expect(json.error.message).not.toContain("172.16.0.1");
  });
});
