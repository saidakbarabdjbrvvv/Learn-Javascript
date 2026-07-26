/**
 * Bitta dars sahifasi — Server Component
 * Slug bo'yicha Prisma dan dars kontentini oladi va render qiladi
 * Dars topilmasa 404 xabari + /lessons ga link
 * Authenticated foydalanuvchilar uchun "Darsni tugatish" tugmasi
 * Validates: Requirements 2.3, 2.4, 2.5, 8.5
 */

import Link from "next/link";
import { ArrowLeft, BookOpen, Lock, Brain, Trophy } from "lucide-react";
import prisma from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";
import { AnimatedContainer } from "@/components/shared/animated-container";
import { LessonContent } from "@/components/lessons/lesson-content";
import { MarkCompleteButton } from "@/components/lessons/mark-complete-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface LessonPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: LessonPageProps) {
  const { slug } = await params;
  const lesson = await prisma.lesson.findUnique({
    where: { slug },
    select: { title: true },
  });

  return {
    title: lesson
      ? `${lesson.title} — JavaScript Learning Platform`
      : "Dars topilmadi — JavaScript Learning Platform",
  };
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { slug } = await params;

  // 1. Foydalanuvchi autentifikatsiyasini tekshirish
  const userId = await getSessionUserId();

  // 2. Darsni slug bo'yicha topish (modul nomi bilan birga)
  const lesson = await prisma.lesson.findUnique({
    where: { slug },
    include: {
      module: {
        select: {
          id: true,
          title: true,
        },
      },
      quizzes: {
        select: { id: true, title: true },
      },
      challenges: {
        select: { id: true, title: true },
      },
    },
  });

  // 3. Dars topilmadi — 404 sahifasi (Requirement 2.4)
  if (!lesson) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <AnimatedContainer animation="fadeIn">
          <Card className="border-muted">
            <CardContent className="flex flex-col items-center justify-center p-12 text-center space-y-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <BookOpen className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h1 className="text-xl font-semibold text-foreground">
                  Dars topilmadi
                </h1>
                <p className="text-sm text-muted-foreground">
                  So&apos;ralgan dars mavjud emas yoki o&apos;chirilgan bo&apos;lishi mumkin.
                </p>
              </div>
              <Button asChild variant="outline">
                <Link href="/lessons">
                  <ArrowLeft className="h-4 w-4" />
                  Darslar ro&apos;yxatiga qaytish
                </Link>
              </Button>
            </CardContent>
          </Card>
        </AnimatedContainer>
      </main>
    );
  }

  // 4. Dars public emas va foydalanuvchi guest — access message
  if (!lesson.isPublic && !userId) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <AnimatedContainer animation="fadeIn">
          <Card className="border-muted">
            <CardContent className="flex flex-col items-center justify-center p-12 text-center space-y-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Lock className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h1 className="text-xl font-semibold text-foreground">
                  Kirish cheklangan
                </h1>
                <p className="text-sm text-muted-foreground">
                  Bu darsga kirish uchun tizimga kirishingiz kerak.
                </p>
              </div>
              <div className="flex gap-3">
                <Button asChild variant="outline">
                  <Link href="/lessons">
                    <ArrowLeft className="h-4 w-4" />
                    Darslar ro&apos;yxati
                  </Link>
                </Button>
                <Button asChild>
                  <Link href="/login">Tizimga kirish</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </AnimatedContainer>
      </main>
    );
  }

  // 5. Authenticated foydalanuvchi uchun completion status tekshirish
  let isCompleted = false;
  if (userId) {
    const progress = await prisma.lessonProgress.findUnique({
      where: {
        userId_lessonId: {
          userId,
          lessonId: lesson.id,
        },
      },
      select: { completed: true },
    });
    isCompleted = progress?.completed ?? false;
  }

  // 6. Code examples ni parse qilish
  const codeExamples = Array.isArray(lesson.codeExamples)
    ? (lesson.codeExamples as { code: string; title: string }[])
    : null;

  return (
    <main className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Back navigation */}
      <AnimatedContainer animation="slideUp">
        <div className="mb-6">
          <Link
            href="/lessons"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Darslar ro&apos;yxatiga qaytish
          </Link>
        </div>
      </AnimatedContainer>

      {/* Lesson header */}
      <AnimatedContainer animation="slideUp" delay={0.05}>
        <div className="mb-8 space-y-2">
          <p className="text-sm text-muted-foreground">
            {lesson.module.title}
          </p>
          <h1 className="text-3xl font-bold text-foreground">
            {lesson.title}
          </h1>
        </div>
      </AnimatedContainer>

      {/* Lesson content */}
      <AnimatedContainer animation="fadeIn" delay={0.1}>
        <LessonContent content={lesson.content} codeExamples={codeExamples} />
      </AnimatedContainer>

      {/* Bog'liq viktorinalar va mashqlar */}
      {(lesson.quizzes.length > 0 || lesson.challenges.length > 0) && (
        <AnimatedContainer animation="fadeIn" delay={0.12}>
          <div className="mt-10 space-y-4">
            {lesson.quizzes.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-lg font-semibold text-foreground">
                  Viktorinalar
                </h2>
                <div className="flex flex-col gap-2">
                  {lesson.quizzes.map((quiz) => (
                    <Button
                      key={quiz.id}
                      asChild
                      variant="outline"
                      className="justify-start"
                    >
                      <Link href={`/quizzes/${quiz.id}`}>
                        <Brain className="h-4 w-4" />
                        {quiz.title}
                      </Link>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {lesson.challenges.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-lg font-semibold text-foreground">
                  Mashqlar
                </h2>
                <div className="flex flex-col gap-2">
                  {lesson.challenges.map((challenge) => (
                    <Button
                      key={challenge.id}
                      asChild
                      variant="outline"
                      className="justify-start"
                    >
                      <Link href={`/challenges/${challenge.id}`}>
                        <Trophy className="h-4 w-4" />
                        {challenge.title}
                      </Link>
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </AnimatedContainer>
      )}

      {/* Mark as completed — faqat authenticated foydalanuvchilar uchun (Requirement 2.5) */}
      {userId && (
        <AnimatedContainer animation="fadeIn" delay={0.15}>
          <div className="mt-10 pt-6 border-t border-border flex items-center justify-between">
            <MarkCompleteButton
              lessonId={lesson.id}
              initialCompleted={isCompleted}
            />
            {/* Keyingi dars yoki modul overview ga link (optional, kengaytirish mumkin) */}
          </div>
        </AnimatedContainer>
      )}
    </main>
  );
}
