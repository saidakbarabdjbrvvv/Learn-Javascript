/**
 * OutputPanel component unit tests
 * Validates: Requirements 3.3, 3.4, 3.5, 3.6, 3.8
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { OutputPanel } from "./output-panel";
import type { CodeExecutorResult } from "@/workers/code-executor.worker";

describe("OutputPanel", () => {
  it("shows executing state when isExecuting is true", () => {
    render(<OutputPanel result={null} isExecuting={true} />);
    expect(screen.getByText("Kod bajarilmoqda...")).toBeTruthy();
  });

  it("shows idle state when no result and not executing", () => {
    render(<OutputPanel result={null} isExecuting={false} />);
    expect(
      screen.getByText("Kodni ishga tushirish uchun Run tugmasini bosing")
    ).toBeTruthy();
  });

  it("displays success output lines (Requirement 3.3)", () => {
    const result: CodeExecutorResult = {
      status: "success",
      output: ["Hello World", "42"],
      executionTime: 10,
      truncated: false,
      lineCount: 2,
    };
    render(<OutputPanel result={result} isExecuting={false} />);
    expect(screen.getByText("Hello World")).toBeTruthy();
    expect(screen.getByText("42")).toBeTruthy();
  });

  it("displays no-output indication (Requirement 3.4)", () => {
    const result: CodeExecutorResult = {
      status: "success",
      output: ["// No output"],
      executionTime: 5,
      truncated: false,
      lineCount: 0,
    };
    render(<OutputPanel result={result} isExecuting={false} />);
    expect(
      screen.getByText(/hech qanday natija chiqarilmadi/)
    ).toBeTruthy();
  });

  it("displays error type and message (Requirement 3.5)", () => {
    const result: CodeExecutorResult = {
      status: "error",
      output: [],
      error: { type: "TypeError", message: "x is not a function" },
      executionTime: 3,
      truncated: false,
      lineCount: 0,
    };
    render(<OutputPanel result={result} isExecuting={false} />);
    expect(screen.getByText("TypeError:")).toBeTruthy();
    expect(screen.getByText("x is not a function")).toBeTruthy();
  });

  it("displays timeout message (Requirement 3.6)", () => {
    const result: CodeExecutorResult = {
      status: "timeout",
      output: [],
      executionTime: 5000,
      truncated: false,
      lineCount: 0,
    };
    render(<OutputPanel result={result} isExecuting={false} />);
    expect(screen.getByText(/5 soniyadan oshdi/)).toBeTruthy();
  });

  it("displays truncation notice (Requirement 3.8)", () => {
    const result: CodeExecutorResult = {
      status: "truncated",
      output: ["line 1", "line 2"],
      executionTime: 100,
      truncated: true,
      lineCount: 1000,
    };
    render(<OutputPanel result={result} isExecuting={false} />);
    expect(screen.getByText(/1000 qatordan oshdi/)).toBeTruthy();
    expect(screen.getByText("line 1")).toBeTruthy();
    expect(screen.getByText("line 2")).toBeTruthy();
  });

  it("shows execution time when result is available", () => {
    const result: CodeExecutorResult = {
      status: "success",
      output: ["test"],
      executionTime: 42,
      truncated: false,
      lineCount: 1,
    };
    render(<OutputPanel result={result} isExecuting={false} />);
    expect(screen.getByText("42ms")).toBeTruthy();
  });
});
