"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useThemeStore } from "@/stores/theme-store";

/**
 * ThemeToggle — Dark/light rejim almashish tugmasi.
 * 300ms ichida temani almashtiradi (Requirement 7.1).
 */
export function ThemeToggle() {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Light rejimga o'tish" : "Dark rejimga o'tish"}
      className="transition-colors duration-300"
    >
      {theme === "dark" ? (
        <Sun className="h-5 w-5" />
      ) : (
        <Moon className="h-5 w-5" />
      )}
    </Button>
  );
}
