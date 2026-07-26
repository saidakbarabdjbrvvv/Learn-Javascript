"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface SidebarModule {
  id: string;
  title: string;
  orderIndex: number;
  lessonCount: number;
  lessons: { slug: string; title: string }[];
}

/**
 * Sidebar — modullar ro'yxati (kurs bo'limlari) uchun navigatsiya.
 * Desktop (>= 1024px) da ko'rinadi, mobil da yashirin.
 * Supports async loading of module data.
 * Requirements: 8.1, 8.3
 */
export function Sidebar() {
  const [modules, setModules] = useState<SidebarModule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedModule, setExpandedModule] = useState<string | null>(null);

  useEffect(() => {
    async function fetchModules() {
      try {
        const response = await fetch("/api/lessons");
        const data = await response.json();

        if (data.success && Array.isArray(data.data)) {
          const mapped: SidebarModule[] = data.data.map(
            (mod: { id: string; title: string; orderIndex: number; lessons: { slug: string; title: string }[] }) => ({
              id: mod.id,
              title: mod.title,
              orderIndex: mod.orderIndex,
              lessonCount: mod.lessons?.length ?? 0,
              lessons: mod.lessons?.map((l: { slug: string; title: string }) => ({
                slug: l.slug,
                title: l.title,
              })) ?? [],
            })
          );
          setModules(mapped);
        }
      } catch {
        // Silently fail — sidebar is supplemental navigation
      } finally {
        setIsLoading(false);
      }
    }

    fetchModules();
  }, []);

  const toggleModule = (moduleId: string) => {
    setExpandedModule((prev) => (prev === moduleId ? null : moduleId));
  };

  return (
    <aside className="hidden lg:block w-64 shrink-0 border-r bg-background">
      <div className="sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto p-4">
        <h2 className="mb-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Modullar
        </h2>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            ))}
          </div>
        ) : modules.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Modullar mavjud emas
          </p>
        ) : (
          <nav className="space-y-1">
            {modules.map((mod) => (
              <div key={mod.id}>
                <button
                  onClick={() => toggleModule(mod.id)}
                  className="flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground text-foreground"
                >
                  <span className="flex items-center gap-2 truncate">
                    <BookOpen className="h-4 w-4 shrink-0 text-primary" />
                    <span className="truncate">{mod.title}</span>
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    <span className="text-xs text-muted-foreground">
                      {mod.lessonCount}
                    </span>
                    <ChevronRight
                      className={`h-3 w-3 transition-transform ${
                        expandedModule === mod.id ? "rotate-90" : ""
                      }`}
                    />
                  </span>
                </button>

                {expandedModule === mod.id && mod.lessons.length > 0 && (
                  <div className="ml-6 mt-1 space-y-1 border-l pl-3">
                    {mod.lessons.map((lesson) => (
                      <Link
                        key={lesson.slug}
                        href={`/lessons/${lesson.slug}`}
                        className="block rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground hover:bg-accent"
                      >
                        {lesson.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
        )}
      </div>
    </aside>
  );
}
