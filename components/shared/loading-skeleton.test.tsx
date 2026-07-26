/**
 * LoadingSkeleton component unit tests
 * Validates: Requirements 8.5
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { LoadingSkeleton } from "./loading-skeleton";

describe("LoadingSkeleton", () => {
  describe("text variant (default)", () => {
    it("renders skeleton items with default count of 1", () => {
      const { container } = render(<LoadingSkeleton />);
      const skeletons = container.querySelectorAll(".animate-pulse");
      expect(skeletons.length).toBe(1);
    });

    it("renders specified count of skeleton items", () => {
      const { container } = render(<LoadingSkeleton variant="text" count={5} />);
      const skeletons = container.querySelectorAll(".animate-pulse");
      expect(skeletons.length).toBe(5);
    });
  });

  describe("card variant", () => {
    it("renders card skeleton items with multiple inner skeletons", () => {
      const { container } = render(<LoadingSkeleton variant="card" count={3} />);
      // Each card has 4 skeleton elements inside
      const cards = container.querySelectorAll(".rounded-lg.border");
      expect(cards.length).toBe(3);
    });

    it("uses a responsive grid layout", () => {
      const { container } = render(<LoadingSkeleton variant="card" count={2} />);
      const grid = container.firstElementChild;
      expect(grid?.className).toContain("grid");
      expect(grid?.className).toContain("sm:grid-cols-2");
      expect(grid?.className).toContain("lg:grid-cols-3");
    });
  });

  describe("page variant", () => {
    it("renders a page header skeleton and content sections", () => {
      const { container } = render(<LoadingSkeleton variant="page" count={2} />);
      // Should have a header area + count content sections
      const skeletons = container.querySelectorAll(".animate-pulse");
      // Header has 2 skeletons + 2 content sections x 3 skeletons = 8
      expect(skeletons.length).toBe(8);
    });
  });

  describe("className prop", () => {
    it("applies additional className to the container", () => {
      const { container } = render(
        <LoadingSkeleton className="my-custom-class" />
      );
      expect(container.firstElementChild?.className).toContain("my-custom-class");
    });
  });
});
