/**
 * Theme API Route unit tests
 * Validates: Requirements 7.3, 7.5
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Mock dependencies
vi.mock("@/lib/auth", () => ({
  getSessionUserId: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  default: {
    user: {
      update: vi.fn(),
    },
  },
}));

import { PUT } from "./route";
import { getSessionUserId } from "@/lib/auth";
import prisma from "@/lib/db";

function createRequest(body: unknown): NextRequest {
  return new NextRequest("http://localhost:3000/api/theme", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("PUT /api/theme", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("validation", () => {
    it("noto'g'ri tema qiymati bilan 400 qaytaradi", async () => {
      const req = createRequest({ theme: "invalid" });
      const res = await PUT(req);
      const data = await res.json();

      expect(res.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error.code).toBe("VALIDATION_ERROR");
    });

    it("tema qiymati bo'lmasa 400 qaytaradi", async () => {
      const req = createRequest({});
      const res = await PUT(req);
      const data = await res.json();

      expect(res.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error.code).toBe("VALIDATION_ERROR");
    });

    it("tema null bo'lsa 400 qaytaradi", async () => {
      const req = createRequest({ theme: null });
      const res = await PUT(req);
      const data = await res.json();

      expect(res.status).toBe(400);
      expect(data.success).toBe(false);
    });
  });

  describe("authenticated user", () => {
    it("'dark' temani bazaga saqlaydi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.user.update).mockResolvedValue({} as never);

      const req = createRequest({ theme: "dark" });
      const res = await PUT(req);
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data.theme).toBe("dark");
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: "user-123" },
        data: { themePreference: "dark" },
      });
    });

    it("'light' temani bazaga saqlaydi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-456");
      vi.mocked(prisma.user.update).mockResolvedValue({} as never);

      const req = createRequest({ theme: "light" });
      const res = await PUT(req);
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data.theme).toBe("light");
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: "user-456" },
        data: { themePreference: "light" },
      });
    });
  });

  describe("unauthenticated user", () => {
    it("bazaga saqlamasdan success qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue(null);

      const req = createRequest({ theme: "dark" });
      const res = await PUT(req);
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data.theme).toBe("dark");
      expect(prisma.user.update).not.toHaveBeenCalled();
    });
  });

  describe("error handling", () => {
    it("bazada xato bo'lsa 500 qaytaradi", async () => {
      vi.mocked(getSessionUserId).mockResolvedValue("user-123");
      vi.mocked(prisma.user.update).mockRejectedValue(
        new Error("DB connection error")
      );

      const req = createRequest({ theme: "dark" });
      const res = await PUT(req);
      const data = await res.json();

      expect(res.status).toBe(500);
      expect(data.success).toBe(false);
      expect(data.error.code).toBe("SERVER_ERROR");
    });
  });
});
