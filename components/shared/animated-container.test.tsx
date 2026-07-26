/**
 * AnimatedContainer component unit tests
 * Validates: Requirements 8.2
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AnimatedContainer } from "./animated-container";

describe("AnimatedContainer", () => {
  it("renders children content", () => {
    render(
      <AnimatedContainer>
        <p>Hello World</p>
      </AnimatedContainer>
    );
    expect(screen.getByText("Hello World")).toBeTruthy();
  });

  it("applies additional className", () => {
    const { container } = render(
      <AnimatedContainer className="my-class">
        <span>Test</span>
      </AnimatedContainer>
    );
    expect(container.firstElementChild?.className).toContain("my-class");
  });

  it("renders with fadeIn variant by default", () => {
    const { container } = render(
      <AnimatedContainer>
        <span>Content</span>
      </AnimatedContainer>
    );
    // Framer Motion renders a div wrapper
    expect(container.firstElementChild?.tagName).toBe("DIV");
    expect(screen.getByText("Content")).toBeTruthy();
  });

  it("renders with slideUp variant", () => {
    render(
      <AnimatedContainer animation="slideUp">
        <span>Slide content</span>
      </AnimatedContainer>
    );
    expect(screen.getByText("Slide content")).toBeTruthy();
  });

  it("renders with scale variant", () => {
    render(
      <AnimatedContainer animation="scale">
        <span>Scale content</span>
      </AnimatedContainer>
    );
    expect(screen.getByText("Scale content")).toBeTruthy();
  });

  it("accepts delay prop without crashing", () => {
    render(
      <AnimatedContainer delay={0.2}>
        <span>Delayed</span>
      </AnimatedContainer>
    );
    expect(screen.getByText("Delayed")).toBeTruthy();
  });
});
