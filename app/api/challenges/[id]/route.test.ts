/**
 * Challenge GET API Route unit tests
 * Validates: Requirements 6.1, 6.7
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Mock dependencies
vi.mock("@/lib/db", () => ({
  default: {
    challenge: {
      findUnique: vi.fn(),
    },
  },
}));

import { GET } from "./route";
import prisma from "@/lib/db";

const mockChallenge = {
  id: "challenge-1",
  title: "Sum funksiyasi",
  description: "Ikki sonni qo'shuvchi funksiya yozing",
  starterCode: "function solution(a, b) {\n  // Kodingizni shu yerga yozing\n}",
  hint: "+ operatoridan foydalaning",
  _count: { testCases: 3 },
};

function createParams(id: string) {
  return { params: Promise.resolve({ id }) };
}

function createRequest(id: string): NextRequest {
  return new NextRequest(`http://localhost:3000/api/challenges/${id}`, {
    method: "GET",
  });
}

describe("GET /api/challenges/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("challenge topilganda", () => {
    it("challenge ma'lumotlarini qaytaradi", async () => {
      vi.mocked(prisma.challenge.findUnique).mockResolvedValue(mockChallenge as never);

      const req = createRequest("challenge-1");
      const res = await GET(req, createParams("challenge-1"));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data.id).toBe("challenge-1");
      expect(json.data.title).toBe("Sum funksiyasi");
      expect(json.data.description).toBe("Ikki sonni qo'shuvchi funksiya yozing");
      expect(json.data.starterCode).toContain("function solution");
      expect(json.data.hint).toBe("+ operatoridan foydalaning");
      expect(json.data.testCaseCount).toBe(3);
    });

    it("hint bo'lmasa undefined qaytaradi", async () => {
      const challengeNoHint = { ...mockChallenge, hint: null };
      vi.mocked(prisma.challenge.findUnique).mockResolvedValue(challengeNoHint as never);

      const req = createRequest("challenge-1");
      const res = await GET(req, createParams("challenge-1"));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.data.hint).toBeUndefined();
    });

    it("test case input/output ni expose qilmaydi", async () => {
      vi.mocked(prisma.challenge.findUnique).mockResolvedValue(mockChallenge as never);

      const req = createRequest("challenge-1");
      const res = await GET(req, createParams("challenge-1"));
      const json = await res.json();

      expect(json.data).not.toHaveProperty("testCases");
      expect(json.data).not.toHaveProperty("_count");
    });
  });

  describe("challenge topilmaganda", () => {
    it("404 NOT_FOUND qaytaradi", async () => {
      vi.mocked(prisma.challenge.findUnique).mockResolvedValue(null);

      const req = createRequest("non-existent");
      const res = await GET(req, createParams("non-existent"));
      const json = await res.json();

      expect(res.status).toBe(404);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("NOT_FOUND");
    });
  });

  describe("error handling", () => {
    it("bazada xato bo'lsa 500 qaytaradi, ichki tafsilotlar yashirin", async () => {
      vi.mocked(prisma.challenge.findUnique).mockRejectedValue(
        new Error("DB connection failed")
      );

      const req = createRequest("challenge-1");
      const res = await GET(req, createParams("challenge-1"));
      const json = await res.json();

      expect(res.status).toBe(500);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("SERVER_ERROR");
      expect(json.error.message).not.toContain("DB connection");
    });
  });
});
