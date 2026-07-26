"use client";

import { useState } from "react";
import { ChevronDown, BookOpen } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LessonCard } from "@/components/lessons/lesson-card";
import { cn } from "@/lib/utils";

interface LessonItem {
  id: string;
  slug: string;
  title: string;
  orderIndex: number;
  isPublic: boolean;
  completed?: boolean;
}

interface ModuleItem {
  id: string;
  title: string;
  description: string;
  orderIndex: number;
  lessons: LessonItem[];
}

export interface ModuleListProps {
  /** Modullar ro'yxati (darslar bilan) */
  modules: ModuleItem[];
}

/**
 * Modul kartochkalari ro'yxati — har bir modul kengaytirib darslarni ko'rsatadi
 * Client component — interaktiv expand/collapse uchun
 * Validates: Requirements 2.1, 2.2, 8.1
 */
export function ModuleList({ modules }: ModuleListProps) {
  // Birinchi modulni default ochiq qilish
  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    new Set(modules.length > 0 ? [modules[0].id] : [])
  );

  function toggleModule(moduleId: string) {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) {
        next.delete(moduleId);
      } else {
        next.add(moduleId);
      }
      return next;
    });
  }

  if (modules.length === 0) {
    return (
      <div className="text-center py-12">
        <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/50" />
        <p className="mt-4 text-muted-foreground">
          Hozircha modullar mavjud emas.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {modules.map((module) => {
        const isExpanded = expandedModules.has(module.id);
        const completedCount = module.lessons.filter(
          (l) => l.completed
        ).length;
        const totalCount = module.lessons.length;

        return (
          <Card key={module.id} className="overflow-hidden">
            <CardHeader
              className="cursor-pointer select-none hover:bg-muted/50 transition-colors"
              onClick={() => toggleModule(module.id)}
              role="button"
              aria-expanded={isExpanded}
              aria-controls={`module-lessons-${module.id}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-lg">
                    {module.orderIndex}. {module.title}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {module.description}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-3 ml-4 shrink-0">
                  {/* Darslar soni */}
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {completedCount > 0
                      ? `${completedCount}/${totalCount} dars`
                      : `${totalCount} dars`}
                  </span>
                  {/* Chevron */}
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 text-muted-foreground transition-transform duration-200",
                      isExpanded && "rotate-180"
                    )}
                  />
                </div>
              </div>
            </CardHeader>

            <AnimatePresence initial={false}>
              {isExpanded && (
                <motion.div
                  id={`module-lessons-${module.id}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <CardContent className="pt-0">
                    {module.lessons.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-2">
                        Bu modulda hali darslar yo&apos;q.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {module.lessons.map((lesson) => (
                          <LessonCard key={lesson.id} lesson={lesson} />
                        ))}
                      </div>
                    )}
                  </CardContent>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        );
      })}
    </div>
  );
}
