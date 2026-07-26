/**
 * Lessons API Route unit tests
 * Validates: Requirements 2.1, 2.2, 2.3, 1.6
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock dependencies
vi.mock("@/lib/auth", () => ({
  getSessionUserId: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  default: {
    module: {
      findMany: vi.fn(),
    },
    lessonProgress: {
      findMany: vi.fn(),
    },
  },
}));

import { GET } from "./route";
import { getSessionUserId } from "@/lib/auth";
import prisma from "@/lib/db";

const mockModules = [
  {
    id: "mod-1",
    title: "Kirish",
    description: "JavaScript asoslari",
    orderIndex: 1,
    lessons: [
      { id: "les-1", slug: "intro", title: "Kirish darsi", orderIndex: 1, isPublic: true },
      { id: "les-2", slug: "variables", title: "O'zgaruvchilar", orderIndex: 2, isPublic: false },
    ],
  },
  {
    id: "mod-2",
    title: "Funktsiyalar",
    description: "Funktsiyalar bilan ishlash",
    orderIndex: 2,
    lessons: [
      { id: "les-3", slug: "functions-intro", title: "Funksiya asoslari", orderIndex: 1, isPublic: true },
    ],
  },
];

describe("GET /api/lessons", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("guest user (unauthenticated)", () => {
    it("faqat isPublic: true darslarni qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue(null);
      vi.mocked(prisma.module.findMany).mockResolvedValue(mockModules as never);

      const res = await GET();
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data).toHaveLength(2);
      // Module 1 should only have the public lesson
      expect(json.data[0].lessons).toHaveLength(1);
      expect(json.data[0].lessons[0].slug).toBe("intro");
      // Module 2 should have its public lesson
      expect(json.data[1].lessons).toHaveLength(1);
      expect(json.data[1].lessons[0].slug).toBe("functions-intro");
    });

    it("completion status qaytarmasligi kerak", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue(null);
      vi.mocked(prisma.module.findMany).mockResolvedValue(mockModules as never);

      const res = await GET();
      const json = await res.json();

      expect(json.data[0].lessons[0]).not.toHaveProperty("completed");
    });
  });

  describe("authenticated user", () => {
    it("barcha darslarni qaytaradi (public va private)", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.module.findMany).mockResolvedValue(mockModules as never);
      vi.mocked(prisma.lessonProgress.findMany).mockResolvedValue([
        { lessonId: "les-1" },
      ] as never);

      const res = await GET();
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      // Module 1 should have both lessons
      expect(json.data[0].lessons).toHaveLength(2);
    });

    it("completion status bilan qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.module.findMany).mockResolvedValue(mockModules as never);
      vi.mocked(prisma.lessonProgress.findMany).mockResolvedValue([
        { lessonId: "les-1" },
      ] as never);

      const res = await GET();
      const json = await res.json();

      // les-1 completed
      expect(json.data[0].lessons[0].completed).toBe(true);
      // les-2 not completed
      expect(json.data[0].lessons[1].completed).toBe(false);
    });
  });

  describe("modullar orderIndex bo'yicha tartiblangan", () => {
    it("modullar va darslar orderIndex bo'yicha saralangan", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue(null);
      vi.mocked(prisma.module.findMany).mockResolvedValue(mockModules as never);

      const res = await GET();
      const json = await res.json();

      expect(json.data[0].orderIndex).toBe(1);
      expect(json.data[1].orderIndex).toBe(2);
      // Prisma orderBy handles the DB sort, we verify the query was made with correct params
      expect(prisma.module.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { orderIndex: "asc" },
        })
      );
    });
  });

  describe("error handling", () => {
    it("bazada xato bo'lsa 500 qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue(null);
      vi.mocked(prisma.module.findMany).mockRejectedValue(
        new Error("DB error")
      );

      const res = await GET();
      const json = await res.json();

      expect(res.status).toBe(500);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("SERVER_ERROR");
    });
  });
});
