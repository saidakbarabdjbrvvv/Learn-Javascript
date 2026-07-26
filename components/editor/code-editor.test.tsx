/**
 * CodeEditor component unit tests
 * Validates: Requirements 3.1, 3.2, 3.10
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

// Mock Monaco Editor
vi.mock("@monaco-editor/react", () => ({
  default: ({
    value,
    onChange,
    options,
    language,
  }: {
    value: string;
    onChange: (v: string | undefined) => void;
    options: Record<string, unknown>;
    language: string;
  }) => (
    <div data-testid="monaco-editor">
      <textarea
        data-testid="monaco-textarea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        readOnly={options.readOnly as boolean}
        data-language={language}
        data-linenumbers={options.lineNumbers as string}
      />
    </div>
  ),
}));

// Mock stores and hooks
const mockSetCode = vi.fn();
const mockSetOriginalCode = vi.fn();
const mockResetCode = vi.fn();
const mockSetOutput = vi.fn();
const mockSetIsExecuting = vi.fn();
const mockExecute = vi.fn().mockResolvedValue(undefined);

vi.mock("@/stores/editor-store", () => ({
  useEditorStore: () => ({
    code: "console.log('hello');",
    setCode: mockSetCode,
    setOriginalCode: mockSetOriginalCode,
    resetCode: mockResetCode,
    setOutput: mockSetOutput,
    setIsExecuting: mockSetIsExecuting,
  }),
}));

vi.mock("@/hooks/use-code-runner", () => ({
  useCodeRunner: () => ({
    execute: mockExecute,
    isExecuting: false,
    result: null,
  }),
}));

vi.mock("@/stores/theme-store", () => ({
  useThemeStore: () => ({
    theme: "light",
  }),
}));

import { CodeEditor } from "./code-editor";

describe("CodeEditor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders Monaco editor with JavaScript language (Requirement 3.2)", () => {
    render(<CodeEditor initialCode="let x = 1;" />);
    const textarea = screen.getByTestId("monaco-textarea");
    expect(textarea.getAttribute("data-language")).toBe("javascript");
  });

  it("renders with line numbers enabled (Requirement 3.2)", () => {
    render(<CodeEditor initialCode="let x = 1;" />);
    const textarea = screen.getByTestId("monaco-textarea");
    expect(textarea.getAttribute("data-linenumbers")).toBe("on");
  });

  it("shows character count indicator (Requirement 3.1)", () => {
    render(<CodeEditor initialCode="let x = 1;" />);
    expect(screen.getByText(/\/10000/)).toBeTruthy();
  });

  it("enforces maxCharacters limit (Requirement 3.1)", () => {
    render(<CodeEditor initialCode="abc" maxCharacters={5} />);
    const textarea = screen.getByTestId("monaco-textarea");

    // Simulate typing beyond max characters
    fireEvent.change(textarea, { target: { value: "abcdefgh" } });

    // Should truncate to 5 characters
    expect(mockSetCode).toHaveBeenCalledWith("abcde");
  });

  it("calls onExecute when Run button is clicked (Requirement 3.3)", () => {
    const onExecute = vi.fn();
    render(<CodeEditor initialCode="let x = 1;" onExecute={onExecute} />);

    const runButton = screen.getByLabelText("Kodni ishga tushirish");
    fireEvent.click(runButton);

    expect(onExecute).toHaveBeenCalledWith("console.log('hello');");
    expect(mockExecute).toHaveBeenCalledWith("console.log('hello');");
  });

  it("calls resetCode and onReset when Reset is clicked (Requirement 3.10)", () => {
    const onReset = vi.fn();
    render(<CodeEditor initialCode="let x = 1;" onReset={onReset} />);

    const resetButton = screen.getByLabelText("Kodni boshlang'ich holatga qaytarish");
    fireEvent.click(resetButton);

    expect(mockResetCode).toHaveBeenCalled();
    expect(onReset).toHaveBeenCalled();
  });

  it("renders in readOnly mode (hides Run/Reset buttons)", () => {
    render(<CodeEditor initialCode="let x = 1;" readOnly />);

    expect(screen.queryByLabelText("Kodni ishga tushirish")).toBeNull();
    expect(screen.queryByLabelText("Kodni boshlang'ich holatga qaytarish")).toBeNull();
    expect(screen.getByText(/Faqat/)).toBeTruthy();
  });

  it("sets originalCode on mount", () => {
    render(<CodeEditor initialCode="let x = 1;" />);
    expect(mockSetOriginalCode).toHaveBeenCalledWith("let x = 1;");
  });
});
