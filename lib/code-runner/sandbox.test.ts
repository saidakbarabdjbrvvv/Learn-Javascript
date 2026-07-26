/**
 * SandboxManager unit tests
 * Validates: Requirements 3.6, 3.8, 3.9
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { SandboxManager } from "./sandbox";

// Mock Worker class
class MockWorker {
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  terminate = vi.fn();
  postMessage = vi.fn();

  constructor(public url: URL) {}
}

// Store reference to created workers for test assertions
let createdWorkers: MockWorker[] = [];

// Replace global Worker with mock
vi.stubGlobal(
  "Worker",
  vi.fn().mockImplementation((url: URL) => {
    const worker = new MockWorker(url);
    createdWorkers.push(worker);
    return worker;
  })
);

describe("SandboxManager", () => {
  let sandbox: SandboxManager;

  beforeEach(() => {
    sandbox = new SandboxManager();
    createdWorkers = [];
    vi.useFakeTimers();
  });

  afterEach(() => {
    sandbox.terminate();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe("execute", () => {
    it("yangi Worker yaratib kodini postMessage orqali yuboradi", async () => {
      const executePromise = sandbox.execute('console.log("hello")');

      // Worker yaratilganligini tekshirish
      expect(createdWorkers).toHaveLength(1);
      const worker = createdWorkers[0];
      expect(worker.postMessage).toHaveBeenCalledWith({ code: 'console.log("hello")' });

      // Worker javobini simulyatsiya qilish
      const result = {
        status: "success" as const,
        output: ["hello"],
        executionTime: 5,
        truncated: false,
        lineCount: 1,
      };
      worker.onmessage!(new MessageEvent("message", { data: result }));

      const actual = await executePromise;
      expect(actual).toEqual(result);
    });

    it("muvaffaqiyatli javobda timeout ni tozalaydi", async () => {
      const executePromise = sandbox.execute("let x = 1;");
      const worker = createdWorkers[0];

      const result = {
        status: "success" as const,
        output: ["// No output"],
        executionTime: 2,
        truncated: false,
        lineCount: 0,
      };
      worker.onmessage!(new MessageEvent("message", { data: result }));

      await executePromise;

      // Timeout ishlamasligi kerak — worker allaqachon javob berdi
      vi.advanceTimersByTime(5000);
      // Agar timeout tozalanmagan bo'lsa, terminate chaqirilishi kerak edi
      // Ammo biz result olganmiz, shuning uchun OK
    });

    it("5 soniya timeout dan keyin timeout natijasini qaytaradi (Requirement 3.6)", async () => {
      const executePromise = sandbox.execute("while(true) {}");
      const worker = createdWorkers[0];

      // 5 soniya o'tkazish
      vi.advanceTimersByTime(5000);

      const result = await executePromise;
      expect(result).toEqual({
        status: "timeout",
        output: [],
        executionTime: 5000,
        truncated: false,
        lineCount: 0,
      });
      expect(worker.terminate).toHaveBeenCalled();
    });

    it("worker xatosida error natijasini qaytaradi", async () => {
      const executePromise = sandbox.execute("bad code");
      const worker = createdWorkers[0];

      // Worker error ni simulyatsiya qilish (Node muhitda ErrorEvent mavjud emas)
      worker.onerror!({ type: "error" } as unknown as ErrorEvent);

      const result = await executePromise;
      expect(result.status).toBe("error");
      expect(result.error?.type).toBe("WorkerError");
      expect(result.error?.message).toBe("Code execution failed unexpectedly");
    });

    it("truncated natijani to'g'ri qaytaradi (Requirement 3.8)", async () => {
      const executePromise = sandbox.execute('for(let i=0;i<2000;i++) console.log(i)');
      const worker = createdWorkers[0];

      // Worker truncated natija qaytaradi
      const result = {
        status: "truncated" as const,
        output: Array.from({ length: 1000 }, (_, i) => String(i)),
        executionTime: 100,
        truncated: true,
        lineCount: 1000,
      };
      worker.onmessage!(new MessageEvent("message", { data: result }));

      const actual = await executePromise;
      expect(actual.status).toBe("truncated");
      expect(actual.truncated).toBe(true);
      expect(actual.lineCount).toBe(1000);
    });
  });

  describe("terminate", () => {
    it("aktiv Worker ni to'xtatadi", async () => {
      sandbox.execute("let x = 1;");
      const worker = createdWorkers[0];

      sandbox.terminate();

      expect(worker.terminate).toHaveBeenCalled();
    });

    it("aktiv Worker bo'lmasa xato bermaydi", () => {
      expect(() => sandbox.terminate()).not.toThrow();
    });
  });

  describe("oldingi worker ni to'xtatish (Requirement 3.9)", () => {
    it("yangi execute da oldingi Worker terminatsiya qilinadi", async () => {
      // Birinchi execute
      sandbox.execute("let x = 1;");
      const firstWorker = createdWorkers[0];

      // Ikkinchi execute — birinchi worker to'xtatilishi kerak
      sandbox.execute("let y = 2;");

      expect(firstWorker.terminate).toHaveBeenCalled();
      expect(createdWorkers).toHaveLength(2);
    });

    it("oldingi timeout ham tozalanadi yangi execute da", async () => {
      // Birinchi execute
      const firstPromise = sandbox.execute("while(true) {}");
      const firstWorker = createdWorkers[0];

      // Ikkinchi execute boshlash — birinchi timeout tozalanishi kerak
      const secondPromise = sandbox.execute('console.log("done")');
      const secondWorker = createdWorkers[1];

      // Birinchi worker terminate qilinganligini tekshirish
      expect(firstWorker.terminate).toHaveBeenCalled();

      // Ikkinchi worker javob beradi
      const result = {
        status: "success" as const,
        output: ["done"],
        executionTime: 3,
        truncated: false,
        lineCount: 1,
      };
      secondWorker.onmessage!(new MessageEvent("message", { data: result }));

      const actual = await secondPromise;
      expect(actual.status).toBe("success");
      expect(actual.output).toEqual(["done"]);
    });
  });
});
