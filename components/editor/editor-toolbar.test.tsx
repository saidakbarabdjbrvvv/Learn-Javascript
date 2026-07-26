/**
 * EditorToolbar component unit tests
 * Validates: Requirements 3.3, 3.9, 3.10
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { EditorToolbar } from "./editor-toolbar";

describe("EditorToolbar", () => {
  it("renders Run and Reset buttons when not readOnly", () => {
    render(
      <EditorToolbar onRun={vi.fn()} onReset={vi.fn()} isExecuting={false} />
    );
    expect(screen.getByLabelText("Kodni ishga tushirish")).toBeTruthy();
    expect(screen.getByLabelText("Kodni boshlang'ich holatga qaytarish")).toBeTruthy();
  });

  it("calls onRun when Run button is clicked (Requirement 3.3)", () => {
    const onRun = vi.fn();
    render(
      <EditorToolbar onRun={onRun} onReset={vi.fn()} isExecuting={false} />
    );
    fireEvent.click(screen.getByLabelText("Kodni ishga tushirish"));
    expect(onRun).toHaveBeenCalledTimes(1);
  });

  it("calls onReset when Reset button is clicked (Requirement 3.10)", () => {
    const onReset = vi.fn();
    render(
      <EditorToolbar onRun={vi.fn()} onReset={onReset} isExecuting={false} />
    );
    fireEvent.click(screen.getByLabelText("Kodni boshlang'ich holatga qaytarish"));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("disables Run button when isExecuting is true (Requirement 3.9)", () => {
    render(
      <EditorToolbar onRun={vi.fn()} onReset={vi.fn()} isExecuting={true} />
    );
    const runButton = screen.getByLabelText("Kodni ishga tushirish") as HTMLButtonElement;
    expect(runButton.disabled).toBe(true);
  });

  it("shows executing status indicator when running", () => {
    render(
      <EditorToolbar onRun={vi.fn()} onReset={vi.fn()} isExecuting={true} />
    );
    expect(screen.getByText("Bajarilmoqda")).toBeTruthy();
  });

  it("shows ready status indicator when idle", () => {
    render(
      <EditorToolbar onRun={vi.fn()} onReset={vi.fn()} isExecuting={false} />
    );
    expect(screen.getByText("Tayyor")).toBeTruthy();
  });

  it("hides action buttons in readOnly mode", () => {
    render(
      <EditorToolbar
        onRun={vi.fn()}
        onReset={vi.fn()}
        isExecuting={false}
        readOnly={true}
      />
    );
    expect(screen.queryByLabelText("Kodni ishga tushirish")).toBeNull();
    expect(screen.queryByLabelText("Kodni boshlang'ich holatga qaytarish")).toBeNull();
    expect(screen.getByText(/Faqat/)).toBeTruthy();
  });
});
