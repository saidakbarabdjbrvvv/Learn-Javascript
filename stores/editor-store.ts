import { create } from "zustand";
import type { CodeExecutorResult } from "@/workers/code-executor.worker";

interface EditorStore {
  code: string;
  originalCode: string;
  isExecuting: boolean;
  output: CodeExecutorResult | null;

  setCode: (code: string) => void;
  setOriginalCode: (code: string) => void;
  resetCode: () => void;
  setOutput: (result: CodeExecutorResult | null) => void;
  setIsExecuting: (executing: boolean) => void;
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  code: "",
  originalCode: "",
  isExecuting: false,
  output: null,

  setCode: (code: string) => {
    set({ code });
  },

  setOriginalCode: (code: string) => {
    set({ originalCode: code, code });
  },

  /**
   * Reset code to the original example source code.
   * Validates: Requirement 3.10
   */
  resetCode: () => {
    const { originalCode } = get();
    set({ code: originalCode, output: null });
  },

  setOutput: (result: CodeExecutorResult | null) => {
    set({ output: result });
  },

  setIsExecuting: (executing: boolean) => {
    set({ isExecuting: executing });
  },
}));
