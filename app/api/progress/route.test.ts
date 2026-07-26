/**
 * Progress API Route unit tests
 * Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Mock dependencies
vi.mock("@/lib/auth", () => ({
  getSessionUserId: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  default: {
    lessonProgress: {
      count: vi.fn(),
      upsert: vi.fn(),
    },
    quizProgress: {
      count: vi.fn(),
      upsert: vi.fn(),
    },
    challengeProgress: {
      count: vi.fn(),
      upsert: vi.fn(),
    },
    module: {
      findMany: vi.fn(),
    },
  },
}));

vi.mock("@/lib/progress", () => ({
  calculateModuleCompletion: vi.fn(),
}));

import { GET, POST } from "./route";
import { getSessionUserId } from "@/lib/auth";
import prisma from "@/lib/db";
import { calculateModuleCompletion } from "@/lib/progress";

function createPostRequest(body: unknown): NextRequest {
  return new NextRequest("http://localhost:3000/api/progress", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("GET /api/progress", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("unauthenticated user uchun 401 qaytaradi", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue(null);

    const res = await GET();
    const json = await res.json();

    expect(res.status).toBe(401);
    expect(json.success).toBe(false);
    expect(json.error.code).toBe("UNAUTHORIZED");
  });

  it("foydalanuvchi progressini qaytaradi (Requirement 5.5)", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue("user-123");
    vi.mocked(prisma.lessonProgress.count).mockResolvedValue(5);
    vi.mocked(prisma.quizProgress.count).mockResolvedValue(3);
    vi.mocked(prisma.challengeProgress.count).mockResolvedValue(2);
    vi.mocked(prisma.module.findMany).mockResolvedValue([
      {
        id: "mod-1",
        title: "Module 1",
        lessons: [
          { id: "l-1", progress: [{ id: "p-1" }] },
          { id: "l-2", progress: [] },
          { id: "l-3", progress: [{ id: "p-3" }] },
        ],
      },
    ] as never);
    vi.mocked(calculateModuleCompletion).mockReturnValue(67);

    const res = await GET();
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.completedLessons).toBe(5);
    expect(json.data.completedQuizzes).toBe(3);
    expect(json.data.passedChallenges).toBe(2);
    expect(json.data.moduleProgress).toHaveLength(1);
    expect(json.data.moduleProgress[0].moduleId).toBe("mod-1");
    expect(json.data.moduleProgress[0].completionPercentage).toBe(67);
  });

  it("bazada xato bo'lsa 500 qaytaradi (Requirement 5.4)", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue("user-123");
    vi.mocked(prisma.lessonProgress.count).mockRejectedValue(
      new Error("DB error")
    );

    const res = await GET();
    const json = await res.json();

    expect(res.status).toBe(500);
    expect(json.success).toBe(false);
    expect(json.error.code).toBe("SERVER_ERROR");
  });
});

describe("POST /api/progress", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("unauthenticated user uchun 401 qaytaradi", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue(null);

    const req = createPostRequest({
      type: "lesson",
      entityId: "l-1",
      status: "completed",
    });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(401);
    expect(json.error.code).toBe("UNAUTHORIZED");
  });

  it("lesson progressni saqlaydi (Requirement 5.1)", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue("user-123");
    vi.mocked(prisma.lessonProgress.upsert).mockResolvedValue({} as never);

    const req = createPostRequest({
      type: "lesson",
      entityId: "lesson-1",
      status: "completed",
    });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.updated).toBe(true);
    expect(prisma.lessonProgress.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId_lessonId: { userId: "user-123", lessonId: "lesson-1" },
        },
        update: expect.objectContaining({ completed: true }),
        create: expect.objectContaining({
          userId: "user-123",
          lessonId: "lesson-1",
          completed: true,
        }),
      })
    );
  });

  it("quiz progressni score bilan saqlaydi (Requirement 5.2)", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue("user-123");
    vi.mocked(prisma.quizProgress.upsert).mockResolvedValue({} as never);

    const req = createPostRequest({
      type: "quiz",
      entityId: "quiz-1",
      status: "completed",
      score: 85,
    });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(prisma.quizProgress.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId_quizId: { userId: "user-123", quizId: "quiz-1" } },
        update: expect.objectContaining({ score: 85, completed: true }),
        create: expect.objectContaining({
          userId: "user-123",
          quizId: "quiz-1",
          score: 85,
          completed: true,
        }),
      })
    );
  });

  it("quiz uchun score bo'lmasa 400 qaytaradi", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue("user-123");

    const req = createPostRequest({
      type: "quiz",
      entityId: "quiz-1",
      status: "completed",
    });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.error.code).toBe("VALIDATION_ERROR");
  });

  it("challenge progressni saqlaydi (Requirement 5.3)", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue("user-123");
    vi.mocked(prisma.challengeProgress.upsert).mockResolvedValue({} as never);

    const req = createPostRequest({
      type: "challenge",
      entityId: "challenge-1",
      status: "passed",
    });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(prisma.challengeProgress.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId_challengeId: { userId: "user-123", challengeId: "challenge-1" },
        },
        update: expect.objectContaining({ passed: true }),
        create: expect.objectContaining({
          userId: "user-123",
          challengeId: "challenge-1",
          passed: true,
        }),
      })
    );
  });

  it("type maydon bo'lmasa 400 qaytaradi", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue("user-123");

    const req = createPostRequest({ entityId: "l-1", status: "completed" });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.error.code).toBe("VALIDATION_ERROR");
  });

  it("noto'g'ri type uchun 400 qaytaradi", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue("user-123");

    const req = createPostRequest({
      type: "invalid",
      entityId: "l-1",
      status: "completed",
    });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.error.code).toBe("VALIDATION_ERROR");
  });

  it("noto'g'ri status uchun 400 qaytaradi", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue("user-123");

    const req = createPostRequest({
      type: "lesson",
      entityId: "l-1",
      status: "invalid",
    });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.error.code).toBe("VALIDATION_ERROR");
  });

  it("bazada xato bo'lsa 500 qaytaradi (Requirement 5.4)", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue("user-123");
    vi.mocked(prisma.lessonProgress.upsert).mockRejectedValue(
      new Error("DB error")
    );

    const req = createPostRequest({
      type: "lesson",
      entityId: "l-1",
      status: "completed",
    });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(500);
    expect(json.error.code).toBe("SERVER_ERROR");
  });
});
