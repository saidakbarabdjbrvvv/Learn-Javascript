/**
 * Lessons sahifasi — Server Component
 * Modullar va darslar kartochkalari ko'rsatiladi
 * Prisma orqali to'g'ridan-to'g'ri ma'lumotlar bazasidan olinadi
 * Validates: Requirements 2.1, 2.2, 2.5, 8.1
 */

import prisma from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";
import { AnimatedContainer } from "@/components/shared/animated-container";
import { ModuleList } from "@/components/lessons/module-list";

export const metadata = {
  title: "Darslar — JavaScript Learning Platform",
  description: "JavaScript darslari va modullar ro'yxati",
};

export default async function LessonsPage() {
  // 1. Foydalanuvchi autentifikatsiyasini tekshirish
  const userId = await getSessionUserId();

  // 2. Modullarni darslar bilan birga olish (orderIndex bo'yicha saralash)
  const modules = await prisma.module.findMany({
    orderBy: { orderIndex: "asc" },
    include: {
      lessons: {
        orderBy: { orderIndex: "asc" },
        select: {
          id: true,
          slug: true,
          title: true,
          orderIndex: true,
          isPublic: true,
        },
      },
    },
  });

  // 3. Authenticated foydalanuvchi uchun completion status olish
  let completedLessonIds: Set<string> = new Set();
  if (userId) {
    const progress = await prisma.lessonProgress.findMany({
      where: { userId, completed: true },
      select: { lessonId: true },
    });
    completedLessonIds = new Set(progress.map((p) => p.lessonId));
  }

  // 4. Ma'lumotlarni formatlash
  const formattedModules = modules.map((module) => {
    const lessons = module.lessons
      .filter((lesson) => {
        // Guest foydalanuvchilar faqat public darslarni ko'radi
        if (!userId) return lesson.isPublic;
        return true;
      })
      .map((lesson) => ({
        id: lesson.id,
        slug: lesson.slug,
        title: lesson.title,
        orderIndex: lesson.orderIndex,
        isPublic: lesson.isPublic,
        ...(userId ? { completed: completedLessonIds.has(lesson.id) } : {}),
      }));

    return {
      id: module.id,
      title: module.title,
      description: module.description,
      orderIndex: module.orderIndex,
      lessons,
    };
  });

  return (
    <main className="container mx-auto px-4 py-8 max-w-4xl">
      <AnimatedContainer animation="slideUp">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Darslar</h1>
          <p className="mt-2 text-muted-foreground">
            JavaScript ni bosqichma-bosqich o&apos;rganing. Modullarni kengaytirib
            darslarni ko&apos;ring.
          </p>
        </div>
      </AnimatedContainer>

      <AnimatedContainer animation="fadeIn" delay={0.1}>
        <ModuleList modules={formattedModules} />
      </AnimatedContainer>
    </main>
  );
}
