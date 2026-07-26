/**
 * Editor Store unit tests
 * Validates: Requirements 3.10, 9.3
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, beforeEach } from "vitest";
import { useEditorStore } from "./editor-store";
import type { CodeExecutorResult } from "@/workers/code-executor.worker";

describe("useEditorStore", () => {
  beforeEach(() => {
    // Reset store state before each test
    useEditorStore.setState({
      code: "",
      originalCode: "",
      isExecuting: false,
      output: null,
    });
  });

  describe("initial state", () => {
    it("boshlang'ich holatda code bo'sh string bo'lishi kerak", () => {
      const state = useEditorStore.getState();
      expect(state.code).toBe("");
      expect(state.originalCode).toBe("");
      expect(state.isExecuting).toBe(false);
      expect(state.output).toBeNull();
    });
  });

  describe("setCode", () => {
    it("code qiymatini yangilaydi", () => {
      useEditorStore.getState().setCode("console.log('hello')");

      expect(useEditorStore.getState().code).toBe("console.log('hello')");
    });

    it("originalCode ni o'zgartirmaydi", () => {
      useEditorStore.setState({ originalCode: "original" });

      useEditorStore.getState().setCode("modified");

      expect(useEditorStore.getState().originalCode).toBe("original");
    });
  });

  describe("setOriginalCode", () => {
    it("originalCode ni o'rnatadi va code ni ham yangilaydi", () => {
      useEditorStore.getState().setOriginalCode("const x = 1;");

      const state = useEditorStore.getState();
      expect(state.originalCode).toBe("const x = 1;");
      expect(state.code).toBe("const x = 1;");
    });
  });

  describe("resetCode", () => {
    it("kodni originalCode ga qaytaradi (Requirement 3.10)", () => {
      useEditorStore.setState({
        originalCode: "const original = true;",
        code: "const modified = false;",
      });

      useEditorStore.getState().resetCode();

      expect(useEditorStore.getState().code).toBe("const original = true;");
    });

    it("output ni null ga o'rnatadi", () => {
      const mockOutput: CodeExecutorResult = {
        status: "success",
        output: ["hello"],
        executionTime: 10,
        truncated: false,
        lineCount: 1,
      };
      useEditorStore.setState({
        originalCode: "original",
        code: "modified",
        output: mockOutput,
      });

      useEditorStore.getState().resetCode();

      expect(useEditorStore.getState().output).toBeNull();
    });

    it("bo'sh originalCode bilan reset qilganda code bo'sh bo'ladi", () => {
      useEditorStore.setState({
        originalCode: "",
        code: "some code",
      });

      useEditorStore.getState().resetCode();

      expect(useEditorStore.getState().code).toBe("");
    });
  });

  describe("setOutput", () => {
    it("output ni o'rnatadi", () => {
      const result: CodeExecutorResult = {
        status: "success",
        output: ["Hello World"],
        executionTime: 5,
        truncated: false,
        lineCount: 1,
      };

      useEditorStore.getState().setOutput(result);

      expect(useEditorStore.getState().output).toEqual(result);
    });

    it("output ni null ga o'rnatadi", () => {
      useEditorStore.setState({
        output: {
          status: "success",
          output: ["test"],
          executionTime: 1,
          truncated: false,
          lineCount: 1,
        },
      });

      useEditorStore.getState().setOutput(null);

      expect(useEditorStore.getState().output).toBeNull();
    });

    it("error statusli natijani saqlaydi", () => {
      const errorResult: CodeExecutorResult = {
        status: "error",
        output: [],
        error: { type: "TypeError", message: "x is not a function" },
        executionTime: 2,
        truncated: false,
        lineCount: 0,
      };

      useEditorStore.getState().setOutput(errorResult);

      expect(useEditorStore.getState().output).toEqual(errorResult);
    });
  });

  describe("setIsExecuting", () => {
    it("isExecuting holatini true ga o'rnatadi", () => {
      useEditorStore.getState().setIsExecuting(true);

      expect(useEditorStore.getState().isExecuting).toBe(true);
    });

    it("isExecuting holatini false ga o'rnatadi", () => {
      useEditorStore.setState({ isExecuting: true });

      useEditorStore.getState().setIsExecuting(false);

      expect(useEditorStore.getState().isExecuting).toBe(false);
    });
  });
});
