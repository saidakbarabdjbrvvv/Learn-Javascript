/**
 * ErrorState component unit tests
 * Validates: Requirements 8.6, 8.7, 8.8
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ErrorState } from "./error-state";

describe("ErrorState", () => {
  it("displays the error message (Requirement 8.6)", () => {
    render(<ErrorState message="Xatolik yuz berdi" />);
    expect(screen.getByRole("alert").textContent).toContain("Xatolik yuz berdi");
  });

  it("displays the AlertCircle icon", () => {
    const { container } = render(<ErrorState message="Error" />);
    // Lucide renders an SVG
    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
  });

  it("renders retry button when onRetry is provided (Requirement 8.8)", () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Failed" onRetry={onRetry} />);
    expect(screen.getByRole("button", { name: /qayta urinish/i })).toBeTruthy();
  });

  it("does not render retry button when onRetry is not provided", () => {
    render(<ErrorState message="Failed" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("calls onRetry when retry button is clicked (Requirement 8.8)", () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Failed" onRetry={onRetry} />);

    fireEvent.click(screen.getByRole("button", { name: /qayta urinish/i }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("shows preserved input message when preserveInput is true (Requirement 8.6)", () => {
    render(
      <ErrorState message="Error" preserveInput={true} />
    );
    expect(
      screen.getByText(/kiritilgan ma.lumotlaringiz saqlanib qolgan/i)
    ).toBeTruthy();
  });

  it("does not show preserved input message when preserveInput is false", () => {
    render(<ErrorState message="Error" preserveInput={false} />);
    expect(
      screen.queryByText(/kiritilgan ma.lumotlaringiz saqlanib qolgan/i)
    ).toBeNull();
  });

  it("can display timeout message (Requirement 8.7)", () => {
    render(
      <ErrorState
        message="So'rov 10 soniya ichida tugamadi. Qayta urinib ko'ring."
        onRetry={() => {}}
      />
    );
    expect(screen.getByRole("alert").textContent).toContain(
      "So'rov 10 soniya ichida tugamadi"
    );
  });

  it("shows timeout-specific helper text when isTimeout is true (Requirement 8.7)", () => {
    render(
      <ErrorState
        message="Yuklash vaqti tugadi."
        isTimeout={true}
        onRetry={() => {}}
      />
    );
    expect(screen.getByRole("alert").textContent).toContain("Yuklash vaqti tugadi");
    expect(screen.getByText(/10 soniya ichida javob bermadi/i)).toBeTruthy();
  });

  it("does not show timeout helper text when isTimeout is false", () => {
    render(<ErrorState message="Error" isTimeout={false} />);
    expect(screen.queryByText(/10 soniya ichida javob bermadi/i)).toBeNull();
  });

  it("applies additional className", () => {
    const { container } = render(
      <ErrorState message="Error" className="custom-class" />
    );
    const card = container.firstElementChild;
    expect(card?.className).toContain("custom-class");
  });
});
