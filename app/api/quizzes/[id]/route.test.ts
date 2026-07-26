/**
 * Quiz GET API Route unit tests
 * Validates: Requirements 4.1, 4.2
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Mock dependencies
vi.mock("@/lib/auth", () => ({
  getSessionUserId: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  default: {
    quiz: {
      findUnique: vi.fn(),
    },
  },
}));

import { GET } from "./route";
import { getSessionUserId } from "@/lib/auth";
import prisma from "@/lib/db";

const mockQuiz = {
  id: "quiz-1",
  title: "JavaScript asoslari",
  questions: [
    {
      id: "q-1",
      text: "console.log nima qaytaradi?",
      orderIndex: 1,
      options: [
        { id: "opt-1", text: "undefined" },
        { id: "opt-2", text: "null" },
      ],
    },
    {
      id: "q-2",
      text: "typeof null nima?",
      orderIndex: 2,
      options: [
        { id: "opt-3", text: "object" },
        { id: "opt-4", text: "null" },
      ],
    },
  ],
};

function createParams(id: string) {
  return { params: Promise.resolve({ id }) };
}

function createRequest(id: string): NextRequest {
  return new NextRequest(`http://localhost:3000/api/quizzes/${id}`, {
    method: "GET",
  });
}

describe("GET /api/quizzes/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("authenticated user", () => {
    it("quiz savollarini orderIndex tartibda qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.quiz.findUnique).mockResolvedValue(mockQuiz as never);

      const req = createRequest("quiz-1");
      const res = await GET(req, createParams("quiz-1"));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data.id).toBe("quiz-1");
      expect(json.data.title).toBe("JavaScript asoslari");
      expect(json.data.questions).toHaveLength(2);
      expect(json.data.questions[0].orderIndex).toBe(1);
      expect(json.data.questions[1].orderIndex).toBe(2);
    });

    it("isCorrect maydonini client ga bermaydi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.quiz.findUnique).mockResolvedValue(mockQuiz as never);

      const req = createRequest("quiz-1");
      const res = await GET(req, createParams("quiz-1"));
      const json = await res.json();

      expect(res.status).toBe(200);
      for (const question of json.data.questions) {
        for (const option of question.options) {
          expect(option).not.toHaveProperty("isCorrect");
        }
      }
    });

    it("options ni id va text bilan qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.quiz.findUnique).mockResolvedValue(mockQuiz as never);

      const req = createRequest("quiz-1");
      const res = await GET(req, createParams("quiz-1"));
      const json = await res.json();

      expect(json.data.questions[0].options[0]).toEqual({
        id: "opt-1",
        text: "undefined",
      });
    });
  });

  describe("unauthenticated user", () => {
    it("401 AUTH_ERROR qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue(null);

      const req = createRequest("quiz-1");
      const res = await GET(req, createParams("quiz-1"));
      const json = await res.json();

      expect(res.status).toBe(401);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("AUTH_ERROR");
    });
  });

  describe("quiz topilmaganda", () => {
    it("404 NOT_FOUND qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.quiz.findUnique).mockResolvedValue(null);

      const req = createRequest("non-existent");
      const res = await GET(req, createParams("non-existent"));
      const json = await res.json();

      expect(res.status).toBe(404);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("NOT_FOUND");
    });
  });

  describe("error handling", () => {
    it("bazada xato bo'lsa 500 qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.quiz.findUnique).mockRejectedValue(
        new Error("DB error")
      );

      const req = createRequest("quiz-1");
      const res = await GET(req, createParams("quiz-1"));
      const json = await res.json();

      expect(res.status).toBe(500);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("SERVER_ERROR");
    });
  });
});
