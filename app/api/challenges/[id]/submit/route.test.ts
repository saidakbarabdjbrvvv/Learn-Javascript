/**
 * Challenge Submit API Route unit tests
 * Validates: Requirements 6.2, 6.3, 6.5, 6.6, 6.8, 6.9
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Mock dependencies
vi.mock("@/lib/auth", () => ({
  getSessionUserId: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  default: {
    challenge: {
      findUnique: vi.fn(),
    },
    challengeProgress: {
      upsert: vi.fn(),
    },
  },
}));

vi.mock("@/lib/challenge", () => ({
  evaluateChallenge: vi.fn(),
}));

import { POST } from "./route";
import { getSessionUserId } from "@/lib/auth";
import prisma from "@/lib/db";
import { evaluateChallenge } from "@/lib/challenge";

const mockChallenge = {
  id: "challenge-1",
  testCases: [
    { id: "tc-1", input: "1, 2", expectedOutput: "3" },
    { id: "tc-2", input: "5, 10", expectedOutput: "15" },
  ],
};

function createParams(id: string) {
  return { params: Promise.resolve({ id }) };
}

function createRequest(id: string, body: unknown): NextRequest {
  return new NextRequest(`http://localhost:3000/api/challenges/${id}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/challenges/[id]/submit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("authentication", () => {
    it("autentifikatsiya qilinmagan foydalanuvchi uchun 401 qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue(null);

      const req = createRequest("challenge-1", { code: "function solution() {}" });
      const res = await POST(req, createParams("challenge-1"));
      const json = await res.json();

      expect(res.status).toBe(401);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("AUTH_ERROR");
    });
  });

  describe("validation - bo'sh kod (Requirement 6.9)", () => {
    it("bo'sh string reject qilinadi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");

      const req = createRequest("challenge-1", { code: "" });
      const res = await POST(req, createParams("challenge-1"));
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("VALIDATION_ERROR");
    });

    it("faqat bo'shliqlardan iborat kod reject qilinadi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");

      const req = createRequest("challenge-1", { code: "   \n\t  " });
      const res = await POST(req, createParams("challenge-1"));
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("VALIDATION_ERROR");
    });

    it("code maydoni yo'q bo'lsa reject qilinadi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");

      const req = createRequest("challenge-1", {});
      const res = await POST(req, createParams("challenge-1"));
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("VALIDATION_ERROR");
    });
  });

  describe("challenge topilmaganda", () => {
    it("404 NOT_FOUND qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.challenge.findUnique).mockResolvedValue(null);

      const req = createRequest("non-existent", { code: "function solution() { return 1; }" });
      const res = await POST(req, createParams("non-existent"));
      const json = await res.json();

      expect(res.status).toBe(404);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("NOT_FOUND");
    });
  });

  describe("muvaffaqiyatli bajarish — barcha test case lar o'tsa (Req 6.3)", () => {
    it("passed: true qaytaradi va progressni yangilaydi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.challenge.findUnique).mockResolvedValue(mockChallenge as never);
      vi.mocked(evaluateChallenge).mockResolvedValue({
        passed: true,
        results: [
          { testCaseId: "tc-1", status: "pass", input: "1, 2", expectedOutput: "3", producedOutput: "3" },
          { testCaseId: "tc-2", status: "pass", input: "5, 10", expectedOutput: "15", producedOutput: "15" },
        ],
      });
      vi.mocked(prisma.challengeProgress.upsert).mockResolvedValue({} as never);

      const req = createRequest("challenge-1", { code: "function solution(a, b) { return a + b; }" });
      const res = await POST(req, createParams("challenge-1"));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data.passed).toBe(true);
      expect(json.data.results).toHaveLength(2);
      expect(prisma.challengeProgress.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId_challengeId: { userId: "user-123", challengeId: "challenge-1" } },
          update: expect.objectContaining({ passed: true }),
          create: expect.objectContaining({ userId: "user-123", challengeId: "challenge-1", passed: true }),
        })
      );
    });
  });

  describe("muvaffaqiyatsiz bajarish — ba'zi test case lar o'tmasa (Req 6.5)", () => {
    it("passed: false qaytaradi, input/expected/produced ko'rsatadi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.challenge.findUnique).mockResolvedValue(mockChallenge as never);
      vi.mocked(evaluateChallenge).mockResolvedValue({
        passed: false,
        results: [
          { testCaseId: "tc-1", status: "pass", input: "1, 2", expectedOutput: "3", producedOutput: "3" },
          { testCaseId: "tc-2", status: "fail", input: "5, 10", expectedOutput: "15", producedOutput: "50" },
        ],
      });

      const req = createRequest("challenge-1", { code: "function solution(a, b) { return a * b; }" });
      const res = await POST(req, createParams("challenge-1"));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data.passed).toBe(false);

      const failingResult = json.data.results.find((r: { status: string }) => r.status === "fail");
      expect(failingResult.input).toBe("5, 10");
      expect(failingResult.expectedOutput).toBe("15");
      expect(failingResult.producedOutput).toBe("50");

      // Progress yangilanmasligi kerak
      expect(prisma.challengeProgress.upsert).not.toHaveBeenCalled();
    });
  });

  describe("noto'g'ri so'rov formati", () => {
    it("JSON parse xatosi 400 qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");

      const req = new NextRequest("http://localhost:3000/api/challenges/challenge-1/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "invalid-json{",
      });
      const res = await POST(req, createParams("challenge-1"));
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("VALIDATION_ERROR");
    });
  });

  describe("error handling", () => {
    it("bazada xato bo'lsa 500 qaytaradi, ichki tafsilotlar yashirin", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.challenge.findUnique).mockRejectedValue(
        new Error("DB connection failed")
      );

      const req = createRequest("challenge-1", { code: "function solution() { return 1; }" });
      const res = await POST(req, createParams("challenge-1"));
      const json = await res.json();

      expect(res.status).toBe(500);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("SERVER_ERROR");
      expect(json.error.message).not.toContain("DB connection");
    });
  });
});
