/**
 * Single Lesson API Route unit tests
 * Validates: Requirements 2.3, 2.4, 2.6, 1.6
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Mock dependencies
vi.mock("@/lib/auth", () => ({
  getSessionUserId: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  default: {
    lesson: {
      findUnique: vi.fn(),
    },
    lessonProgress: {
      findUnique: vi.fn(),
    },
  },
}));

import { GET } from "./route";
import { getSessionUserId } from "@/lib/auth";
import prisma from "@/lib/db";

const mockLesson = {
  id: "les-1",
  slug: "intro",
  title: "Kirish darsi",
  content: "# Kirish\n\nJavaScript haqida...",
  codeExamples: [{ code: "console.log('Hello')", title: "Salom dunyo" }],
  orderIndex: 1,
  moduleId: "mod-1",
  isPublic: true,
};

const mockPrivateLesson = {
  ...mockLesson,
  id: "les-2",
  slug: "variables",
  title: "O'zgaruvchilar",
  isPublic: false,
};

function createParams(slug: string) {
  return { params: Promise.resolve({ slug }) };
}

function createRequest(slug: string): NextRequest {
  return new NextRequest(`http://localhost:3000/api/lessons/${slug}`, {
    method: "GET",
  });
}

describe("GET /api/lessons/[slug]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("dars topilganda", () => {
    it("public darsni guest uchun qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue(null);
      vi.mocked(prisma.lesson.findUnique).mockResolvedValue(mockLesson as never);

      const req = createRequest("intro");
      const res = await GET(req, createParams("intro"));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data.slug).toBe("intro");
      expect(json.data.content).toBe("# Kirish\n\nJavaScript haqida...");
      expect(json.data.codeExamples).toHaveLength(1);
      expect(json.data).not.toHaveProperty("completed");
    });

    it("authenticated user uchun completion status qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.lesson.findUnique).mockResolvedValue(mockLesson as never);
      vi.mocked(prisma.lessonProgress.findUnique).mockResolvedValue({
        completed: true,
      } as never);

      const req = createRequest("intro");
      const res = await GET(req, createParams("intro"));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.data.completed).toBe(true);
    });

    it("progress bo'lmasa completed: false qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.lesson.findUnique).mockResolvedValue(mockLesson as never);
      vi.mocked(prisma.lessonProgress.findUnique).mockResolvedValue(null);

      const req = createRequest("intro");
      const res = await GET(req, createParams("intro"));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.data.completed).toBe(false);
    });
  });

  describe("dars topilmaganda", () => {
    it("404 NOT_FOUND xatosini qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue(null);
      vi.mocked(prisma.lesson.findUnique).mockResolvedValue(null);

      const req = createRequest("non-existent");
      const res = await GET(req, createParams("non-existent"));
      const json = await res.json();

      expect(res.status).toBe(404);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("NOT_FOUND");
    });
  });

  describe("private dars va guest user", () => {
    it("403 FORBIDDEN xatosini qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue(null);
      vi.mocked(prisma.lesson.findUnique).mockResolvedValue(mockPrivateLesson as never);

      const req = createRequest("variables");
      const res = await GET(req, createParams("variables"));
      const json = await res.json();

      expect(res.status).toBe(403);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("FORBIDDEN");
    });

    it("authenticated user private darsga kira oladi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.lesson.findUnique).mockResolvedValue(mockPrivateLesson as never);
      vi.mocked(prisma.lessonProgress.findUnique).mockResolvedValue(null);

      const req = createRequest("variables");
      const res = await GET(req, createParams("variables"));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data.slug).toBe("variables");
    });
  });

  describe("error handling", () => {
    it("bazada xato bo'lsa 500 qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue(null);
      vi.mocked(prisma.lesson.findUnique).mockRejectedValue(
        new Error("DB error")
      );

      const req = createRequest("intro");
      const res = await GET(req, createParams("intro"));
      const json = await res.json();

      expect(res.status).toBe(500);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("SERVER_ERROR");
    });
  });
});
