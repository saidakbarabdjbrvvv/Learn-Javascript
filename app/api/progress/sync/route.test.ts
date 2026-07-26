/**
 * Progress Sync API Route unit tests
 * Validates: Requirements 5.9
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
      findMany: vi.fn(),
      upsert: vi.fn(),
    },
    quizProgress: {
      findMany: vi.fn(),
      upsert: vi.fn(),
    },
    challengeProgress: {
      findMany: vi.fn(),
      upsert: vi.fn(),
    },
  },
}));

vi.mock("@/lib/progress", () => ({
  mergeGuestProgress: vi.fn(),
}));

import { POST } from "./route";
import { getSessionUserId } from "@/lib/auth";
import prisma from "@/lib/db";
import { mergeGuestProgress } from "@/lib/progress";

function createRequest(body: unknown): NextRequest {
  return new NextRequest("http://localhost:3000/api/progress/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/progress/sync", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(prisma.lessonProgress.findMany).mockResolvedValue([]);
    vi.mocked(prisma.quizProgress.findMany).mockResolvedValue([]);
    vi.mocked(prisma.challengeProgress.findMany).mockResolvedValue([]);
    vi.mocked(prisma.lessonProgress.upsert).mockResolvedValue({} as never);
    vi.mocked(prisma.quizProgress.upsert).mockResolvedValue({} as never);
    vi.mocked(prisma.challengeProgress.upsert).mockResolvedValue({} as never);
  });

  it("unauthenticated user uchun 401 qaytaradi", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue(null);

    const req = createRequest({ updates: [] });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(401);
    expect(json.success).toBe(false);
    expect(json.error.code).toBe("UNAUTHORIZED");
  });

  it("updates massivi bo'lmasa 400 qaytaradi", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue("user-123");

    const req = createRequest({});
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.error.code).toBe("VALIDATION_ERROR");
  });

  it("guest progressni merge qiladi (Requirement 5.9)", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue("user-123");
    vi.mocked(prisma.lessonProgress.findMany).mockResolvedValue([
      { lessonId: "l-1", completedAt: new Date("2024-01-01") },
    ] as never);
    vi.mocked(prisma.quizProgress.findMany).mockResolvedValue([]);
    vi.mocked(prisma.challengeProgress.findMany).mockResolvedValue([]);

    const guestUpdates = [
      {
        type: "lesson",
        entityId: "l-2",
        status: "completed",
        timestamp: "2024-01-15T00:00:00.000Z",
      },
    ];

    const mergedResult = [
      {
        type: "lesson",
        entityId: "l-1",
        status: "completed",
        timestamp: "2024-01-01T00:00:00.000Z",
      },
      {
        type: "lesson",
        entityId: "l-2",
        status: "completed",
        timestamp: "2024-01-15T00:00:00.000Z",
      },
    ];

    vi.mocked(mergeGuestProgress).mockReturnValue(mergedResult as never);

    const req = createRequest({ updates: guestUpdates });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.merged).toBe(2);
    expect(mergeGuestProgress).toHaveBeenCalledWith(
      guestUpdates,
      expect.arrayContaining([
        expect.objectContaining({ type: "lesson", entityId: "l-1" }),
      ])
    );
  });

  it("merge natijasini bazaga saqlaydi", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue("user-123");

    const mergedResult = [
      {
        type: "lesson",
        entityId: "l-1",
        status: "completed",
        timestamp: "2024-01-15T00:00:00.000Z",
      },
      {
        type: "quiz",
        entityId: "q-1",
        status: "completed",
        score: 90,
        timestamp: "2024-01-15T00:00:00.000Z",
      },
      {
        type: "challenge",
        entityId: "c-1",
        status: "passed",
        timestamp: "2024-01-15T00:00:00.000Z",
      },
    ];

    vi.mocked(mergeGuestProgress).mockReturnValue(mergedResult as never);

    const req = createRequest({ updates: [] });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.data.merged).toBe(3);

    expect(prisma.lessonProgress.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId_lessonId: { userId: "user-123", lessonId: "l-1" },
        },
      })
    );
    expect(prisma.quizProgress.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId_quizId: { userId: "user-123", quizId: "q-1" },
        },
      })
    );
    expect(prisma.challengeProgress.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId_challengeId: { userId: "user-123", challengeId: "c-1" },
        },
      })
    );
  });

  it("bazada xato bo'lsa 500 qaytaradi", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue("user-123");
    vi.mocked(prisma.lessonProgress.findMany).mockRejectedValue(
      new Error("DB error")
    );

    const req = createRequest({ updates: [] });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(500);
    expect(json.success).toBe(false);
    expect(json.error.code).toBe("SERVER_ERROR");
  });

  it("bo'sh updates massivini qabul qiladi", async () => {
    vi.mocked(getSessionUserId).mockResolvedValue("user-123");
    vi.mocked(mergeGuestProgress).mockReturnValue([]);

    const req = createRequest({ updates: [] });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.merged).toBe(0);
  });
});
