/**
 * useCodeRunner hook unit tests
 * Validates: Requirements 3.3, 3.7, 3.9
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useCodeRunner } from "./use-code-runner";

// Mock Worker class
class MockWorker {
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  terminate = vi.fn();
  postMessage = vi.fn();

  constructor(public url: URL) {}
}

let createdWorkers: MockWorker[] = [];

vi.stubGlobal(
  "Worker",
  vi.fn().mockImplementation((url: URL) => {
    const worker = new MockWorker(url);
    createdWorkers.push(worker);
    return worker;
  })
);

describe("useCodeRunner", () => {
  beforeEach(() => {
    createdWorkers = [];
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("boshlang'ich holatda isExecuting false va result null bo'ladi", () => {
    const { result } = renderHook(() => useCodeRunner());

    expect(result.current.isExecuting).toBe(false);
    expect(result.current.result).toBeNull();
    expect(result.current.output).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it("execute() isExecuting ni true ga o'zgartiradi (Requirement 3.3)", async () => {
    const { result } = renderHook(() => useCodeRunner());

    // Execute boshlash
    let executePromise: Promise<void>;
    act(() => {
      executePromise = result.current.execute('console.log("test")');
    });

    expect(result.current.isExecuting).toBe(true);

    // Worker javob berishi
    const worker = createdWorkers[0];
    const executionResult = {
      status: "success" as const,
      output: ["test"],
      executionTime: 10,
      truncated: false,
      lineCount: 1,
    };

    await act(async () => {
      worker.onmessage!(new MessageEvent("message", { data: executionResult }));
      await executePromise!;
    });

    expect(result.current.isExecuting).toBe(false);
    expect(result.current.result).toEqual(executionResult);
    expect(result.current.output).toEqual(["test"]);
  });

  it("execute() muvaffaqiyatli natijani result ga saqlaydi", async () => {
    const { result } = renderHook(() => useCodeRunner());

    let executePromise: Promise<void>;
    act(() => {
      executePromise = result.current.execute("1 + 1");
    });

    const worker = createdWorkers[0];
    const executionResult = {
      status: "success" as const,
      output: ["2"],
      executionTime: 3,
      truncated: false,
      lineCount: 1,
    };

    await act(async () => {
      worker.onmessage!(new MessageEvent("message", { data: executionResult }));
      await executePromise!;
    });

    expect(result.current.result).toEqual(executionResult);
    expect(result.current.error).toBeNull();
  });

  it("execute() output ni yangilaydi (Requirement 3.7)", async () => {
    const { result } = renderHook(() => useCodeRunner());

    let executePromise: Promise<void>;
    act(() => {
      executePromise = result.current.execute('console.log("a"); console.log("b")');
    });

    const worker = createdWorkers[0];
    const executionResult = {
      status: "success" as const,
      output: ["a", "b"],
      executionTime: 5,
      truncated: false,
      lineCount: 2,
    };

    await act(async () => {
      worker.onmessage!(new MessageEvent("message", { data: executionResult }));
      await executePromise!;
    });

    expect(result.current.output).toEqual(["a", "b"]);
  });

  it("cancel() worker ni to'xtatadi va isExecuting false bo'ladi (Requirement 3.9)", async () => {
    const { result } = renderHook(() => useCodeRunner());

    act(() => {
      result.current.execute("while(true) {}");
    });

    expect(result.current.isExecuting).toBe(true);
    const worker = createdWorkers[0];

    act(() => {
      result.current.cancel();
    });

    expect(worker.terminate).toHaveBeenCalled();
    expect(result.current.isExecuting).toBe(false);
  });

  it("yangi execute da oldingi worker terminatsiya qilinadi (Requirement 3.9)", async () => {
    const { result } = renderHook(() => useCodeRunner());

    // Birinchi execute
    act(() => {
      result.current.execute("let x = 1;");
    });

    const firstWorker = createdWorkers[0];

    // Ikkinchi execute — birinchi worker terminatsiya qilinishi kerak
    act(() => {
      result.current.execute("let y = 2;");
    });

    expect(firstWorker.terminate).toHaveBeenCalled();
    expect(createdWorkers).toHaveLength(2);
  });

  it("unmount da worker tozalanadi", () => {
    const { result, unmount } = renderHook(() => useCodeRunner());

    // Execute boshlash (worker yaratilishi uchun)
    act(() => {
      result.current.execute("let x = 1;");
    });

    const worker = createdWorkers[0];

    unmount();

    expect(worker.terminate).toHaveBeenCalled();
  });

  it("timeout holatida timeout result qaytariladi", async () => {
    const { result } = renderHook(() => useCodeRunner());

    let executePromise: Promise<void>;
    act(() => {
      executePromise = result.current.execute("while(true) {}");
    });

    // 5 soniya timeout
    await act(async () => {
      vi.advanceTimersByTime(5000);
      await executePromise!;
    });

    expect(result.current.isExecuting).toBe(false);
    expect(result.current.result?.status).toBe("timeout");
  });

  it("error holatida error state yangilanadi", async () => {
    const { result } = renderHook(() => useCodeRunner());

    let executePromise: Promise<void>;
    act(() => {
      executePromise = result.current.execute("bad code");
    });

    const worker = createdWorkers[0];
    const errorResult = {
      status: "error" as const,
      output: [],
      error: { type: "SyntaxError", message: "Unexpected token" },
      executionTime: 1,
      truncated: false,
      lineCount: 0,
    };

    await act(async () => {
      worker.onmessage!(new MessageEvent("message", { data: errorResult }));
      await executePromise!;
    });

    expect(result.current.result?.status).toBe("error");
    expect(result.current.result?.error?.type).toBe("SyntaxError");
  });
});
