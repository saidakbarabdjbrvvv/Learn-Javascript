/**
 * Quiz Submit API Route unit tests
 * Validates: Requirements 4.3, 4.4, 4.5, 4.8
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
    quizProgress: {
      upsert: vi.fn(),
    },
  },
}));

vi.mock("@/lib/quiz", () => ({
  calculateQuizScore: vi.fn(),
}));

import { POST } from "./route";
import { getSessionUserId } from "@/lib/auth";
import prisma from "@/lib/db";
import { calculateQuizScore } from "@/lib/quiz";

const mockQuizWithAnswers = {
  id: "quiz-1",
  questions: [
    {
      id: "q-1",
      options: [
        { id: "opt-1", isCorrect: true },
        { id: "opt-2", isCorrect: false },
      ],
    },
    {
      id: "q-2",
      options: [
        { id: "opt-3", isCorrect: false },
        { id: "opt-4", isCorrect: true },
      ],
    },
  ],
};

function createParams(id: string) {
  return { params: Promise.resolve({ id }) };
}

function createRequest(id: string, body: unknown): NextRequest {
  return new NextRequest(`http://localhost:3000/api/quizzes/${id}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/quizzes/[id]/submit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(calculateQuizScore).mockReturnValue(50);
    vi.mocked(prisma.quizProgress.upsert).mockResolvedValue({} as never);
  });

  describe("muvaffaqiyatli topshirish", () => {
    it("to'g'ri ball va natijalarni qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.quiz.findUnique).mockResolvedValue(
        mockQuizWithAnswers as never
      );
      vi.mocked(calculateQuizScore).mockReturnValue(100);

      const body = {
        answers: [
          { questionId: "q-1", selectedOptionId: "opt-1" },
          { questionId: "q-2", selectedOptionId: "opt-4" },
        ],
      };

      const req = createRequest("quiz-1", body);
      const res = await POST(req, createParams("quiz-1"));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data.totalQuestions).toBe(2);
      expect(json.data.correctAnswers).toBe(2);
      expect(json.data.score).toBe(100);
      expect(json.data.questionResults).toHaveLength(2);
    });

    it("noto'g'ri javoblarni to'g'ri belgilaydi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.quiz.findUnique).mockResolvedValue(
        mockQuizWithAnswers as never
      );
      vi.mocked(calculateQuizScore).mockReturnValue(50);

      const body = {
        answers: [
          { questionId: "q-1", selectedOptionId: "opt-1" }, // to'g'ri
          { questionId: "q-2", selectedOptionId: "opt-3" }, // noto'g'ri
        ],
      };

      const req = createRequest("quiz-1", body);
      const res = await POST(req, createParams("quiz-1"));
      const json = await res.json();

      expect(json.data.correctAnswers).toBe(1);
      expect(json.data.questionResults[0].isCorrect).toBe(true);
      expect(json.data.questionResults[0].correctOptionId).toBe("opt-1");
      expect(json.data.questionResults[1].isCorrect).toBe(false);
      expect(json.data.questionResults[1].correctOptionId).toBe("opt-4");
      expect(json.data.questionResults[1].selectedOptionId).toBe("opt-3");
    });

    it("calculateQuizScore funksiyasini chaqiradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.quiz.findUnique).mockResolvedValue(
        mockQuizWithAnswers as never
      );

      const body = {
        answers: [
          { questionId: "q-1", selectedOptionId: "opt-1" },
          { questionId: "q-2", selectedOptionId: "opt-4" },
        ],
      };

      const req = createRequest("quiz-1", body);
      await POST(req, createParams("quiz-1"));

      expect(calculateQuizScore).toHaveBeenCalledWith(2, 2);
    });

    it("QuizProgress ga saqlaydi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.quiz.findUnique).mockResolvedValue(
        mockQuizWithAnswers as never
      );
      vi.mocked(calculateQuizScore).mockReturnValue(100);

      const body = {
        answers: [
          { questionId: "q-1", selectedOptionId: "opt-1" },
          { questionId: "q-2", selectedOptionId: "opt-4" },
        ],
      };

      const req = createRequest("quiz-1", body);
      await POST(req, createParams("quiz-1"));

      expect(prisma.quizProgress.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId_quizId: { userId: "user-123", quizId: "quiz-1" } },
          update: expect.objectContaining({ score: 100, completed: true }),
          create: expect.objectContaining({
            userId: "user-123",
            quizId: "quiz-1",
            score: 100,
            completed: true,
          }),
        })
      );
    });
  });

  describe("validatsiya xatolari", () => {
    it("unauthenticated user uchun 401 qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue(null);

      const body = { answers: [] };
      const req = createRequest("quiz-1", body);
      const res = await POST(req, createParams("quiz-1"));
      const json = await res.json();

      expect(res.status).toBe(401);
      expect(json.error.code).toBe("AUTH_ERROR");
    });

    it("answers ro'yxati bo'lmasa 400 qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");

      const body = {};
      const req = createRequest("quiz-1", body);
      const res = await POST(req, createParams("quiz-1"));
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json.error.code).toBe("VALIDATION_ERROR");
    });

    it("javoblar soni savollarga mos kelmasa 400 qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.quiz.findUnique).mockResolvedValue(
        mockQuizWithAnswers as never
      );

      const body = {
        answers: [{ questionId: "q-1", selectedOptionId: "opt-1" }],
      };

      const req = createRequest("quiz-1", body);
      const res = await POST(req, createParams("quiz-1"));
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json.error.code).toBe("VALIDATION_ERROR");
      expect(json.error.message).toContain("2");
      expect(json.error.message).toContain("1");
    });

    it("savol javobsiz qolsa 400 qaytaradi (Requirement 4.8)", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.quiz.findUnique).mockResolvedValue(
        mockQuizWithAnswers as never
      );

      // 2 ta javob lekin ikkalasi bir savolga
      const body = {
        answers: [
          { questionId: "q-1", selectedOptionId: "opt-1" },
          { questionId: "q-1", selectedOptionId: "opt-2" },
        ],
      };

      const req = createRequest("quiz-1", body);
      const res = await POST(req, createParams("quiz-1"));
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json.error.code).toBe("VALIDATION_ERROR");
    });

    it("selectedOptionId bo'lmasa 400 qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.quiz.findUnique).mockResolvedValue(
        mockQuizWithAnswers as never
      );

      const body = {
        answers: [
          { questionId: "q-1", selectedOptionId: "" },
          { questionId: "q-2", selectedOptionId: "opt-4" },
        ],
      };

      const req = createRequest("quiz-1", body);
      const res = await POST(req, createParams("quiz-1"));
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json.error.code).toBe("VALIDATION_ERROR");
    });
  });

  describe("quiz topilmaganda", () => {
    it("404 NOT_FOUND qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.quiz.findUnique).mockResolvedValue(null);

      const body = {
        answers: [{ questionId: "q-1", selectedOptionId: "opt-1" }],
      };

      const req = createRequest("non-existent", body);
      const res = await POST(req, createParams("non-existent"));
      const json = await res.json();

      expect(res.status).toBe(404);
      expect(json.error.code).toBe("NOT_FOUND");
    });
  });

  describe("error handling", () => {
    it("bazada xato bo'lsa 500 qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.quiz.findUnique).mockRejectedValue(
        new Error("DB error")
      );

      const body = {
        answers: [{ questionId: "q-1", selectedOptionId: "opt-1" }],
      };

      const req = createRequest("quiz-1", body);
      const res = await POST(req, createParams("quiz-1"));
      const json = await res.json();

      expect(res.status).toBe(500);
      expect(json.error.code).toBe("SERVER_ERROR");
    });
  });
});
