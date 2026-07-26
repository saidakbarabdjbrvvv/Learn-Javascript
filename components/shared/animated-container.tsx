"use client";

import { motion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";

export interface AnimatedContainerProps {
  /** Content to animate */
  children: React.ReactNode;
  /** Animation variant type */
  animation?: "fadeIn" | "slideUp" | "scale";
  /** Optional animation delay in seconds */
  delay?: number;
  /** Additional CSS class names */
  className?: string;
}

/**
 * All animation durations are capped at 500ms (0.5s) per Requirement 8.2.
 */
const ANIMATION_DURATION = 0.4;

const animationVariants: Record<string, Variants> = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
  },
  slideUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
  },
  scale: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
  },
};

/**
 * Framer Motion wrapper for page transitions and content state changes.
 * All animations complete within 500ms (Requirement 8.2).
 */
export function AnimatedContainer({
  children,
  animation = "fadeIn",
  delay = 0,
  className,
}: AnimatedContainerProps) {
  const variants = animationVariants[animation];

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={variants}
      transition={{
        duration: ANIMATION_DURATION,
        delay,
        ease: "easeOut",
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
