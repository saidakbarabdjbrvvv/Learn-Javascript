# Implementation Plan: JavaScript Learning Platform

## Overview

Bu reja Next.js App Router asosidagi JavaScript o'rganish platformasini bosqichma-bosqich amalga oshirish uchun mo'ljallangan. Har bir topshiriq mustaqil tekshirilishi mumkin bo'lgan kichik birlik bo'lib, loyiha tuzilmasidan boshlab, ma'lumotlar qatlami, autentifikatsiya, asosiy funksiyalar va UI komponentlargacha barcha sohalarni qamrab oladi.

## Tasks

- [x] 1. Loyiha tuzilmasi va asosiy infratuzilma
  - [x] 1.1 Next.js loyihasini yaratish va asosiy konfiguratsiya
    - Next.js App Router loyihasini TypeScript bilan yaratish
    - Tailwind CSS, shadcn/ui, Framer Motion, Zustand, Prisma, Monaco Editor, fast-check, vitest paketlarini o'rnatish
    - `tsconfig.json`, `tailwind.config.ts`, `next.config.ts` fayllarini sozlash
    - `.env.local` namunasini yaratish (DATABASE_URL, NEXTAUTH_SECRET)
    - _Requirements: 9.1, 9.3, 8.1_

  - [x] 1.2 Prisma schema va ma'lumotlar bazasi migratsiyasi
    - `prisma/schema.prisma` faylida barcha modellarni yaratish (User, Module, Lesson, Quiz, QuizQuestion, QuizOption, Challenge, TestCase, LessonProgress, QuizProgress, ChallengeProgress, LoginAttempt)
    - Migratsiyani ishga tushirish (`prisma migrate dev`)
    - `lib/db.ts` da Prisma client singleton yaratish
    - _Requirements: 9.1, 9.5, 9.6_

  - [x] 1.3 TypeScript type definitions yaratish
    - `types/` papkasida barcha interfeys va turlarni yaratish: `lesson.ts`, `quiz.ts`, `challenge.ts`, `progress.ts`, `auth.ts`
    - API response formatini aniqlash (`ApiResponse<T>`, `ApiErrorResponse`)
    - _Requirements: 9.1_

  - [x] 1.4 Global stillar va tema tizimini sozlash
    - `styles/globals.css` da CSS custom properties (light/dark tokenlar) ni yaratish
    - Tailwind konfiguratsiyasida tema ranglarini bog'lash
    - shadcn/ui komponentlarini o'rnatish (Button, Card, Input, Dialog, Skeleton, Toast)
    - _Requirements: 7.1, 7.2, 8.1_

  - [x] 1.5 Prisma seed skriptini yaratish
    - `prisma/seed.ts` da namuna modullar, darslar, viktorinalar va mashqlarni yaratish
    - Seed skriptini `package.json` ga qo'shish
    - _Requirements: 9.2_

- [x] 2. Autentifikatsiya tizimi
  - [x] 2.1 Input validatsiya funksiyalarini yaratish
    - `lib/validators.ts` da email (RFC 5322) va password (8-128 belgi) validatsiyasini yozish
    - Xato xabarlarini aniq qaysi maydon noto'g'ri ekanligini ko'rsatadigan qilib yaratish
    - _Requirements: 1.1, 1.7_

  - [x]* 2.2 Property test: Invalid input rejection
    - **Property 4: Invalid input rejection**
    - **Validates: Requirements 1.7**

  - [x] 2.3 Auth utility funksiyalarini yaratish
    - `lib/auth.ts` da password hashing (bcrypt), JWT/session token yaratish, cookie boshqarish funksiyalarini yozish
    - Sessiya tekshirish middleware ni yaratish
    - _Requirements: 1.1, 1.3, 1.5_

  - [x] 2.4 Register API route
    - `app/api/auth/register/route.ts` — email/password validatsiya, duplikat tekshirish, hisob yaratish, sessiya boshlash
    - _Requirements: 1.1, 1.2, 1.7_

  - [ ]* 2.5 Property test: Registration-Login round trip
    - **Property 1: Registration-Login round trip**
    - **Validates: Requirements 1.1, 1.3**

  - [ ]* 2.6 Property test: Duplicate email rejection
    - **Property 3: Duplicate email rejection**
    - **Validates: Requirements 1.2**

  - [x] 2.7 Login API route
    - `app/api/auth/login/route.ts` — credentials tekshirish, sessiya yaratish, login attempt loglash
    - Rate limiting: 5 urinish / 15 daqiqa / bitta email — hisobni 15 daqiqa qulflash
    - _Requirements: 1.3, 1.4, 1.8_

  - [ ]* 2.8 Property test: Invalid credentials rejection
    - **Property 2: Invalid credentials rejection**
    - **Validates: Requirements 1.4**

  - [x] 2.9 Logout API route
    - `app/api/auth/logout/route.ts` — sessiyani tugatish, cookie tozalash
    - _Requirements: 1.5_

  - [x] 2.10 Auth Zustand store yaratish
    - `stores/auth-store.ts` — login, register, logout action lari, loading/error holatlari
    - _Requirements: 1.1, 1.3, 9.3_

  - [x] 2.11 Login va Register sahifalarini yaratish
    - `app/(auth)/login/page.tsx` — login forma (email, password, submit, xato xabarlari)
    - `app/(auth)/register/page.tsx` — register forma (email, password, submit, xato xabarlari)
    - `components/auth/login-form.tsx`, `components/auth/register-form.tsx`
    - _Requirements: 1.1, 1.3, 1.7, 8.1_

- [x] 3. Checkpoint — Autentifikatsiya tizimini tekshirish
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Theme tizimi
  - [x] 4.1 Theme Zustand store yaratish
    - `stores/theme-store.ts` — theme toggle, persist to cookie, load from cookie/OS preference
    - SSR flash prevention uchun cookie-based theme detection
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.6, 7.7_

  - [x] 4.2 Theme toggle komponenti va Theme API route
    - `components/shared/theme-toggle.tsx` — dark/light almashish tugmasi (300ms ichida)
    - `app/api/theme/route.ts` — tema preferenceni saqlash
    - _Requirements: 7.1, 7.3, 7.5_

  - [ ]* 4.3 Property test: Theme preference round trip
    - **Property 25: Theme preference round trip**
    - **Validates: Requirements 7.3, 7.4**

- [x] 5. Layout va navigatsiya
  - [x] 5.1 Root layout va providers
    - `app/layout.tsx` — ThemeProvider, fonts, metadata, global providers
    - Tema classini html elementga qo'shish (server-side cookie dan)
    - _Requirements: 7.2, 7.4, 8.1_

  - [x] 5.2 Navbar, Sidebar va Footer komponentlari
    - `components/layout/navbar.tsx` — logo, navigatsiya linklari, theme toggle, auth tugmalari
    - `components/layout/sidebar.tsx` — modullar ro'yxati (mobil uchun collapsed)
    - `components/layout/footer.tsx` — pastki ma'lumotlar
    - _Requirements: 8.1, 8.3_

  - [x] 5.3 Shared komponentlar yaratish
    - `components/shared/loading-skeleton.tsx` — 100ms ichida loading indikator
    - `components/shared/error-state.tsx` — xato xabari + retry tugmasi
    - `components/shared/animated-container.tsx` — Framer Motion wrapper (500ms max)
    - _Requirements: 8.2, 8.5, 8.6, 8.7, 8.8_ 

- [x] 6. Darslar moduli
  - [x] 6.1 Lessons API routes
    - `app/api/lessons/route.ts` — GET: barcha modullar va darslar ro'yxati (orderIndex bo'yicha saralash)
    - `app/api/lessons/[slug]/route.ts` — GET: bitta dars kontenti (slug bo'yicha)
    - Guest foydalanuvchi uchun `isPublic: true` darslarni ko'rsatish
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.6, 1.6_

  - [ ]* 6.2 Property test: Lesson ordering within module
    - **Property 6: Lesson ordering within module**
    - **Validates: Requirements 2.1, 2.2**

  - [ ]* 6.3 Property test: Guest access to public lessons
    - **Property 5: Guest access to public lessons**
    - **Validates: Requirements 1.6**

  - [ ]* 6.4 Property test: Lesson slug uniqueness
    - **Property 7: Lesson slug uniqueness**
    - **Validates: Requirements 2.6**

  - [x] 6.5 Lessons sahifasi (modullar ro'yxati)
    - `app/lessons/page.tsx` — Server Component, modullar va darslar kartochkalari
    - `components/lessons/module-list.tsx` — modul kartochkalari ro'yxati
    - `components/lessons/lesson-card.tsx` — dars kartochkasi (title, completion badge)
    - _Requirements: 2.1, 2.2, 2.5, 8.1_

  - [x] 6.6 Bitta dars sahifasi
    - `app/lessons/[slug]/page.tsx` — Server Component, dars kontenti render
    - `components/lessons/lesson-content.tsx` — markdown/rich text render, kod misollari
    - 404 sahifasi (dars topilmasa) — modul overview ga link
    - "Darsni tugatish" tugmasi (authenticated foydalanuvchilar uchun)
    - _Requirements: 2.3, 2.4, 2.5, 8.5_

- [x] 7. Kod muharriri va sandbox
  - [x] 7.1 Web Worker code executor yaratish
    - `workers/code-executor.worker.ts` — izolyatsiya qilingan scope da kod bajarish
    - `fetch`, `XMLHttpRequest`, `WebSocket`, `localStorage`, `document`, `window` ni bloklash
    - `console.log` ni output sifatida ushlash (max 1000 qator)
    - 5 soniya timeout
    - _Requirements: 3.3, 3.5, 3.6, 3.8, 3.11_

  - [x] 7.2 Sandbox Manager yaratish
    - `lib/code-runner/sandbox.ts` — SandboxManager class: execute, terminate
    - Oldingi worker ni to'xtatib yangi ishga tushirish
    - Timeout handling (5 soniya), output truncation (1000 qator)
    - _Requirements: 3.6, 3.8, 3.9_

  - [ ]* 7.3 Property test: Code execution captures output
    - **Property 8: Code execution captures output**
    - **Validates: Requirements 3.3**

  - [ ]* 7.4 Property test: Output truncation at 1000 lines
    - **Property 9: Output truncation at 1000 lines**
    - **Validates: Requirements 3.8**

  - [ ]* 7.5 Property test: Sandbox isolation
    - **Property 12: Sandbox isolation**
    - **Validates: Requirements 3.11**

  - [ ]* 7.6 Property test: Runtime error reporting
    - **Property 11: Runtime error reporting**
    - **Validates: Requirements 3.5**

  - [x] 7.7 useCodeRunner custom hook
    - `hooks/use-code-runner.ts` — SandboxManager ni React da ishlatish uchun hook
    - Execute, cancel, streaming output, loading holati
    - _Requirements: 3.3, 3.7, 3.9_

  - [x] 7.8 Editor Zustand store yaratish
    - `stores/editor-store.ts` — code, originalCode, isExecuting, output, resetCode, execute
    - _Requirements: 3.10, 9.3_

  - [x] 7.9 Monaco Editor komponenti
    - `components/editor/code-editor.tsx` — Monaco Editor wrapper (JavaScript, syntax highlighting, line numbers, 10000 char limit)
    - `components/editor/output-panel.tsx` — natija paneli (success, error, timeout, truncated ko'rsatish)
    - `components/editor/editor-toolbar.tsx` — Run, Reset tugmalari, execution status
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.10_

  - [ ]* 7.10 Property test: Code reset restores original
    - **Property 10: Code reset restores original**
    - **Validates: Requirements 3.10**

- [x] 8. Checkpoint — Kod muharriri va sandbox ni tekshirish
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Viktorina (Quiz) tizimi
  - [x] 9.1 Quiz score hisoblash funksiyasini yaratish
    - `lib/quiz.ts` — `calculateQuizScore(correct, total)`: round((correct/total)*100)
    - Edge case: total = 0
    - _Requirements: 4.4_

  - [ ]* 9.2 Property test: Quiz score calculation
    - **Property 16: Quiz score calculation**
    - **Validates: Requirements 4.4**

  - [x] 9.3 Quiz API routes
    - `app/api/quizzes/[id]/route.ts` — GET: quiz savollari (orderIndex tartibda)
    - `app/api/quizzes/[id]/submit/route.ts` — POST: javoblarni qabul qilish, ball hisoblash, natija qaytarish
    - Javob tanlanmagan bo'lsa reject qilish
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.8_

  - [ ]* 9.4 Property test: Quiz question ordering
    - **Property 13: Quiz question ordering**
    - **Validates: Requirements 4.1**

  - [ ]* 9.5 Property test: Quiz question structure validity
    - **Property 14: Quiz question structure validity**
    - **Validates: Requirements 4.2**

  - [ ]* 9.6 Property test: Quiz answer correctness determination
    - **Property 15: Quiz answer correctness determination**
    - **Validates: Requirements 4.3**

  - [x] 9.7 Quiz Zustand store yaratish
    - `stores/quiz-store.ts` — currentQuiz, currentQuestionIndex, answers, result, selectAnswer, submitQuiz, resetQuiz
    - _Requirements: 4.1, 4.6, 9.3_

  - [x] 9.8 Quiz UI komponentlari
    - `components/quiz/quiz-question.tsx` — savol matni va javob variantlari
    - `components/quiz/answer-option.tsx` — bitta javob varianti (tanlash, to'g'ri/noto'g'ri ko'rsatish)
    - `components/quiz/quiz-results.tsx` — ball, har bir savol uchun natija
    - _Requirements: 4.1, 4.2, 4.3, 4.5, 4.8_

  - [x] 9.9 Quiz sahifasi
    - `app/quizzes/[id]/page.tsx` — quiz savollari, bitta-bitta ko'rsatish, submit, natija
    - Savollar tartibda, javob tanlash majburiy, oxirgi savolda yakuniy submit
    - Quiz tark etilsa progressni discard qilish
    - _Requirements: 4.1, 4.4, 4.5, 4.6, 4.7_

- [x] 10. Mashq (Challenge) tizimi
  - [x] 10.1 Challenge evaluation logikasini yaratish
    - `lib/challenge.ts` — test case evaluation: produced output vs expected output, timeout handling, runtime error handling
    - Challenge pass condition: barcha test case lar "pass" bo'lsa
    - _Requirements: 6.2, 6.3, 6.5, 6.6, 6.8_

  - [ ]* 10.2 Property test: Challenge test case evaluation
    - **Property 21: Challenge test case evaluation**
    - **Validates: Requirements 6.2**

  - [ ]* 10.3 Property test: Challenge pass condition
    - **Property 22: Challenge pass condition**
    - **Validates: Requirements 6.3**

  - [ ]* 10.4 Property test: Failing test case displays details
    - **Property 23: Failing test case displays details**
    - **Validates: Requirements 6.5**

  - [ ]* 10.5 Property test: Challenge runtime error handling
    - **Property 24: Challenge runtime error handling**
    - **Validates: Requirements 6.8**

  - [x] 10.6 Challenge API routes
    - `app/api/challenges/[id]/route.ts` — GET: challenge ma'lumotlari (description, starterCode, testCaseCount, hint)
    - `app/api/challenges/[id]/submit/route.ts` — POST: yechimni qabul qilish, test case larda bajarish, natija qaytarish
    - Bo'sh kod submit qilishni reject qilish
    - _Requirements: 6.1, 6.2, 6.3, 6.5, 6.6, 6.8, 6.9_

  - [x] 10.7 Challenge UI komponentlari
    - `components/challenge/challenge-description.tsx` — masala tavsifi, test case soni
    - `components/challenge/challenge-editor.tsx` — Monaco Editor + starterCode, submit tugmasi
    - `components/challenge/test-results.tsx` — har bir test case natijasi (pass/fail/timeout/error)
    - Hint ko'rsatish tugmasi (agar mavjud bo'lsa)
    - _Requirements: 6.1, 6.2, 6.5, 6.7, 6.8_

  - [x] 10.8 Challenge sahifasi
    - `app/challenges/[id]/page.tsx` — challenge ochish, kod yozish, submit, natijalarni ko'rsatish
    - _Requirements: 6.1, 6.2, 6.3, 6.5_

- [x] 11. Checkpoint — Quiz va Challenge tizimlarini tekshirish
  - Ensure all tests pass, ask the user if questions arise.

- [x] 12. Progress tracking tizimi
  - [~] 12.1 Progress hisoblash funksiyalarini yaratish
    - `lib/progress.ts` — module completion percentage: round((completed/total)*100), total=0 bo'lsa 0
    - Guest progress merge logikasi: union of completed items
    - _Requirements: 5.6, 5.7, 5.9_

  - [ ]* 12.2 Property test: Module completion percentage calculation
    - **Property 18: Module completion percentage calculation**
    - **Validates: Requirements 5.6, 5.7**

  - [ ]* 12.3 Property test: Guest progress merge on login
    - **Property 20: Guest progress merge on login**
    - **Validates: Requirements 5.9**

  - [ ]* 12.4 Property test: Progress persistence round trip
    - **Property 17: Progress persistence round trip**
    - **Validates: Requirements 5.1, 5.2, 5.3**

  - [ ]* 12.5 Property test: Dashboard displays correct counts
    - **Property 19: Dashboard displays correct counts**
    - **Validates: Requirements 5.5**

  - [x] 12.6 Progress API routes
    - `app/api/progress/route.ts` — GET: foydalanuvchi progressi, POST: progress yangilash (lesson complete, quiz score, challenge passed)
    - `app/api/progress/sync/route.ts` — POST: guest progress ni merge qilish
    - Saqlash muvaffaqiyatsiz bo'lsa xato xabarini qaytarish
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.9_

  - [x] 12.7 Progress Zustand store yaratish
    - `stores/progress-store.ts` — fetchProgress, markLessonComplete, submitQuizScore, markChallengePassed, syncPendingUpdates, mergeGuestProgress
    - Pending updates queue (retry logic: 3 retries, exponential backoff)
    - Guest progress localStorage da saqlash
    - _Requirements: 5.1, 5.4, 5.8, 5.9, 9.3_

  - [x] 12.8 Progress dashboard sahifasi
    - `app/dashboard/page.tsx` — tugallangan darslar, viktorinalar, mashqlar soni
    - `components/progress/stats-overview.tsx` — umumiy statistika
    - `components/progress/module-progress.tsx` — har bir modul uchun completion percentage
    - `components/progress/progress-card.tsx` — individual progress element
    - _Requirements: 5.5, 5.6, 5.7, 8.1_

- [x] 13. Home sahifasi
  - [x] 13.1 Home page yaratish
    - `app/page.tsx` — hero section, platformani tanishtirish, "Darslarni boshlash" CTA
    - Framer Motion animatsiyalari (500ms max)
    - Responsive layout (360px - 1920px)
    - _Requirements: 8.1, 8.2, 8.3_

- [x] 14. Xavfsizlik va ishonchlilik
  - [x] 14.1 Middleware yaratish (auth va rate limiting)
    - `middleware.ts` — himoyalangan route larni tekshirish, sessiya validatsiya
    - Rate limiting: login endpoint uchun 5 urinish/15 daqiqa, boshqa API lar uchun 100 so'rov/daqiqa
    - _Requirements: 1.8, 9.4_

  - [ ]* 14.2 Property test: Database error safe response
    - **Property 27: Database error safe response**
    - **Validates: Requirements 9.4**

  - [ ]* 14.3 Property test: Entity ID stability across updates
    - **Property 28: Entity ID stability across updates**
    - **Validates: Requirements 9.5**

  - [ ]* 14.4 Property test: Content validation rejects missing required fields
    - **Property 29: Content validation rejects missing required fields**
    - **Validates: Requirements 9.6**

- [x] 15. Responsiv layout va accessibility
  - [x] 15.1 Responsive layout tuning va overflow preventi on
    - Barcha sahifalarni 360px-1920px viewport da tekshirish
    - Uzun kontent uchun wrapping/scrolling qo'shish
    - Timeout holatlari uchun 10 soniya ichida error state ko'rsatish
    - _Requirements: 8.3, 8.4, 8.7_

  - [ ]* 15.2 Property test: Responsive layout no horizontal overflow
    - **Property 26: Responsive layout no horizontal overflow**
    - **Validates: Requirements 8.3**

- [x] 16. Final checkpoint — Barcha testlarni tekshirish
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- TypeScript is the implementation language throughout (Next.js + Prisma + Vitest)
- fast-check kutubxonasi property-based testing uchun ishlatiladi
- Vitest test runner sifatida ishlatiladi

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3", "1.4"] },
    { "id": 2, "tasks": ["1.5", "2.1"] },
    { "id": 3, "tasks": ["2.2", "2.3"] },
    { "id": 4, "tasks": ["2.4", "2.7", "2.9", "2.10"] },
    { "id": 5, "tasks": ["2.5", "2.6", "2.8", "2.11"] },
    { "id": 6, "tasks": ["4.1", "5.1"] },
    { "id": 7, "tasks": ["4.2", "5.2", "5.3"] },
    { "id": 8, "tasks": ["4.3", "6.1"] },
    { "id": 9, "tasks": ["6.2", "6.3", "6.4", "6.5"] },
    { "id": 10, "tasks": ["6.6", "7.1"] },
    { "id": 11, "tasks": ["7.2"] },
    { "id": 12, "tasks": ["7.3", "7.4", "7.5", "7.6", "7.7", "7.8"] },
    { "id": 13, "tasks": ["7.9", "7.10"] },
    { "id": 14, "tasks": ["9.1"] },
    { "id": 15, "tasks": ["9.2", "9.3", "9.7"] },
    { "id": 16, "tasks": ["9.4", "9.5", "9.6", "9.8"] },
    { "id": 17, "tasks": ["9.9", "10.1"] },
    { "id": 18, "tasks": ["10.2", "10.3", "10.4", "10.5", "10.6"] },
    { "id": 19, "tasks": ["10.7", "10.8"] },
    { "id": 20, "tasks": ["12.1"] },
    { "id": 21, "tasks": ["12.2", "12.3", "12.4", "12.5", "12.6"] },
    { "id": 22, "tasks": ["12.7", "12.8"] },
    { "id": 23, "tasks": ["13.1", "14.1"] },
    { "id": 24, "tasks": ["14.2", "14.3", "14.4", "15.1"] },
    { "id": 25, "tasks": ["15.2"] }
  ]
}
```
