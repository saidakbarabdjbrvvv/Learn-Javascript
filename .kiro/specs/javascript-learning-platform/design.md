# Design Document: JavaScript Learning Platform

## Overview

Ushbu hujjat JavaScript Learning Platform uchun texnik dizaynni belgilaydi. Platforma Next.js App Router asosida qurilgan full-stack ilova bo'lib, foydalanuvchilarga tuzilgan darslar, interaktiv kod muharriri (Monaco Editor), viktorinalar, kod mashqlari (challenges) va shaxsiy progress monitoringini taqdim etadi.

Arxitektura quyidagi asosiy tamoyillarga asoslanadi:
- **Server Components** — iloji boricha server tomonida render qilish (SEO va tezlik uchun)
- **Isolated Code Execution** — foydalanuvchi kodini xavfsiz sandbox muhitida bajarish (Web Worker orqali) 
- **Optimistic UI** — foydalanuvchi harakatlari natijasini darhol ko'rsatish, keyin serverga yuborish
- **Content-Driven Architecture** — barcha o'quv kontenti bazada saqlanadi, kod o'zgartirishsiz yangilanadi

## Architecture

### Tizim komponentlari va ma'lumotlar oqimi

```mermaid
graph TB
    subgraph Client["Browser (Client)"]
        UI[UI Layer<br/>shadcn/ui + Tailwind + Framer Motion]
        ZS[Zustand Stores<br/>Auth, Progress, Theme, Editor]
        ME[Monaco Editor<br/>Code Editing]
        WW[Web Worker<br/>Code Sandbox]
    end

    subgraph Server["Next.js Server"]
        AR[API Routes<br/>/api/*]
        SC[Server Components<br/>Pages & Layouts]
        MW[Middleware<br/>Auth & Rate Limiting]
    end

    subgraph Data["Data Layer"]
        PR[Prisma ORM]
        PG[(PostgreSQL<br/>Content Store)]
    end

    UI --> ZS
    UI --> ME
    ME --> WW
    ZS --> AR
    SC --> PR
    AR --> PR
    PR --> PG
    MW --> AR
```

### Ma'lumotlar oqimi (Data Flow)

1. **Kontent so'rovi**: Client → Server Component → Prisma → PostgreSQL → Rendered HTML
2. **Foydalanuvchi harakati** (progress, quiz): Client → Zustand → API Route → Prisma → PostgreSQL
3. **Kod bajarish**: Monaco Editor → Web Worker (sandbox) → Natija → UI
4. **Autentifikatsiya**: Client → API Route → Prisma (users) → JWT/Session → Cookie

### Tizim diagrammasi (Page-level)

```mermaid
graph LR
    subgraph Pages
        HP[Home Page]
        LP[Lessons Page]
        LD[Lesson Detail]
        QP[Quiz Page]
        CP[Challenge Page]
        DP[Dashboard/Progress]
        AUTH[Auth Pages]
    end

    subgraph Shared
        NAV[Navigation]
        TH[Theme Toggle]
        FOOT[Footer]
    end

    HP --> LP
    LP --> LD
    LD --> QP
    LD --> CP
    AUTH --> DP
    NAV --> HP
    NAV --> LP
    NAV --> DP
```

## Components and Interfaces

### Loyiha tuzilmasi (Folder Structure)

```
javascript-learning-platform/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout (theme, fonts, providers)
│   ├── page.tsx                  # Home page
│   ├── (auth)/                   # Auth route group
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── lessons/                  # Darslar
│   │   ├── page.tsx              # Modules/lessons ro'yxati
│   │   └── [slug]/page.tsx       # Bitta dars sahifasi
│   ├── quizzes/
│   │   └── [id]/page.tsx         # Quiz sahifasi
│   ├── challenges/
│   │   └── [id]/page.tsx         # Challenge sahifasi
│   ├── dashboard/page.tsx        # Progress dashboard
│   └── api/                      # API Routes
│       ├── auth/
│       │   ├── register/route.ts
│       │   ├── login/route.ts
│       │   └── logout/route.ts
│       ├── lessons/
│       │   └── [slug]/route.ts
│       ├── quizzes/
│       │   ├── [id]/route.ts
│       │   └── [id]/submit/route.ts
│       ├── challenges/
│       │   ├── [id]/route.ts
│       │   └── [id]/submit/route.ts
│       ├── progress/
│       │   ├── route.ts
│       │   └── sync/route.ts
│       └── theme/route.ts
├── components/                   # Qayta ishlatiladigan komponentlar
│   ├── ui/                       # shadcn/ui komponentlari
│   ├── layout/
│   │   ├── navbar.tsx
│   │   ├── sidebar.tsx
│   │   └── footer.tsx
│   ├── auth/
│   │   ├── login-form.tsx
│   │   └── register-form.tsx
│   ├── lessons/
│   │   ├── lesson-card.tsx
│   │   ├── lesson-content.tsx
│   │   └── module-list.tsx
│   ├── editor/
│   │   ├── code-editor.tsx       # Monaco Editor wrapper
│   │   ├── output-panel.tsx      # Natija paneli
│   │   └── editor-toolbar.tsx
│   ├── quiz/
│   │   ├── quiz-question.tsx
│   │   ├── quiz-results.tsx
│   │   └── answer-option.tsx
│   ├── challenge/
│   │   ├── challenge-editor.tsx
│   │   ├── test-results.tsx
│   │   └── challenge-description.tsx
│   ├── progress/
│   │   ├── progress-card.tsx
│   │   ├── module-progress.tsx
│   │   └── stats-overview.tsx
│   └── shared/
│       ├── loading-skeleton.tsx
│       ├── error-state.tsx
│       ├── theme-toggle.tsx
│       └── animated-container.tsx
├── lib/                          # Utility va servis funksiyalar
│   ├── db.ts                     # Prisma client instance
│   ├── auth.ts                   # Auth utility funksiyalari
│   ├── validators.ts             # Input validatsiya (email, password)
│   ├── code-runner/
│   │   ├── worker.ts             # Web Worker kodi
│   │   └── sandbox.ts            # Sandbox manager
│   └── utils.ts                  # Umumiy yordamchi funksiyalar
├── stores/                       # Zustand state stores
│   ├── auth-store.ts
│   ├── progress-store.ts
│   ├── theme-store.ts
│   ├── editor-store.ts
│   └── quiz-store.ts
├── prisma/
│   ├── schema.prisma             # Prisma schema
│   ├── seed.ts                   # Seed data
│   └── migrations/               # Migratsiyalar
├── workers/
│   └── code-executor.worker.ts   # Web Worker fayli
├── types/                        # TypeScript type definitions
│   ├── lesson.ts
│   ├── quiz.ts
│   ├── challenge.ts
│   ├── progress.ts
│   └── auth.ts
├── hooks/                        # Custom React hooks
│   ├── use-code-runner.ts
│   ├── use-quiz.ts
│   └── use-progress.ts
├── styles/
│   └── globals.css               # Tailwind directives + custom tokens
├── tailwind.config.ts
├── next.config.ts
├── tsconfig.json
├── package.json
└── .env.local
```

### Asosiy komponentlar interfeyslari

#### Code Editor komponenti

```typescript
interface CodeEditorProps {
  initialCode: string;
  language?: "javascript";
  readOnly?: boolean;
  maxCharacters?: number; // default: 10000
  onExecute?: (code: string) => void;
  onReset?: () => void;
}

interface CodeRunnerResult {
  status: "success" | "error" | "timeout" | "truncated";
  output: string[];
  error?: { type: string; message: string };
  executionTime: number;
  truncated: boolean;
  lineCount: number;
}
```

#### Quiz Engine komponenti

```typescript
interface QuizQuestion {
  id: string;
  text: string;
  options: QuizOption[];
  orderIndex: number;
}

interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

interface QuizSubmission {
  quizId: string;
  answers: { questionId: string; selectedOptionId: string }[];
}

interface QuizResult {
  score: number; // 0-100, rounded integer
  totalQuestions: number;
  correctAnswers: number;
  questionResults: {
    questionId: string;
    isCorrect: boolean;
    correctOptionId: string;
    selectedOptionId: string;
  }[];
}
```

#### Challenge Engine komponenti

```typescript
interface Challenge {
  id: string;
  title: string;
  description: string;
  starterCode: string;
  hint?: string;
  testCaseCount: number;
}

interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
}

interface TestCaseResult {
  testCaseId: string;
  status: "pass" | "fail" | "timeout" | "error";
  input: string;
  expectedOutput: string;
  producedOutput?: string;
  error?: { type: string; message: string };
}

interface ChallengeSubmissionResult {
  passed: boolean;
  results: TestCaseResult[];
}
```

#### Progress Tracker interfeysi

```typescript
interface UserProgress {
  completedLessons: number;
  completedQuizzes: number;
  passedChallenges: number;
  moduleProgress: ModuleProgress[];
}

interface ModuleProgress {
  moduleId: string;
  moduleName: string;
  completionPercentage: number; // 0-100, rounded integer
  totalLessons: number;
  completedLessons: number;
}

interface ProgressUpdate {
  type: "lesson" | "quiz" | "challenge";
  entityId: string;
  status: "completed" | "passed";
  score?: number; // faqat quiz uchun
  timestamp: string;
}
```

### Kod bajarish strategiyasi (Code Execution — Web Worker Sandbox)

Foydalanuvchi kodini xavfsiz bajarish uchun **Web Worker** yondashuvi qo'llaniladi:

```mermaid
sequenceDiagram
    participant User as Foydalanuvchi
    participant Editor as Monaco Editor
    participant Manager as Sandbox Manager
    participant Worker as Web Worker

    User->>Editor: Kodni yozadi
    User->>Editor: "Run" tugmasini bosadi
    Editor->>Manager: execute(code)
    Manager->>Manager: Oldingi Worker ni to'xtatadi (agar bor bo'lsa)
    Manager->>Worker: Yangi Worker yaratadi
    Manager->>Worker: postMessage({ code, timeout: 5000 })
    Worker->>Worker: Kodni eval qiladi (izolyatsiya qilingan scope)
    Worker-->>Manager: postMessage({ output, status })
    Manager-->>Editor: Natijani qaytaradi
    Editor-->>User: Output panelida ko'rsatadi
```

**Sandbox xavfsizlik qoidalari:**
- `fetch`, `XMLHttpRequest`, `WebSocket` — bloklangan
- `localStorage`, `sessionStorage`, `document`, `window` — mavjud emas
- `setTimeout`, `setInterval` — vaqt chegarasi bilan (5 soniya umumiy)
- `console.log` — output sifatida ushlangan (max 1000 qator)
- Har bir bajarish alohida Worker instance da amalga oshiriladi

**Sandbox Manager implementatsiyasi:**

```typescript
class SandboxManager {
  private currentWorker: Worker | null = null;
  private timeoutId: ReturnType<typeof setTimeout> | null = null;

  async execute(code: string): Promise<CodeRunnerResult> {
    // Oldingi bajarishni to'xtatish
    this.terminate();

    return new Promise((resolve) => {
      this.currentWorker = new Worker(
        new URL("../workers/code-executor.worker.ts", import.meta.url)
      );

      // 5 soniya timeout
      this.timeoutId = setTimeout(() => {
        this.terminate();
        resolve({
          status: "timeout",
          output: [],
          executionTime: 5000,
          truncated: false,
          lineCount: 0,
        });
      }, 5000);

      this.currentWorker.onmessage = (event) => {
        clearTimeout(this.timeoutId!);
        resolve(event.data);
      };

      this.currentWorker.postMessage({ code });
    });
  }

  terminate(): void {
    if (this.currentWorker) {
      this.currentWorker.terminate();
      this.currentWorker = null;
    }
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }
}
```

### State Management (Zustand Stores)

Har bir domain uchun alohida Zustand store yaratiladi:

#### Auth Store

```typescript
interface AuthState {
  user: AuthenticatedUser | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}
```

#### Progress Store

```typescript
interface ProgressState {
  progress: UserProgress | null;
  pendingUpdates: ProgressUpdate[]; // serverga yuborilmagan yangilanishlar
  isLoading: boolean;
  error: string | null;
  fetchProgress: () => Promise<void>;
  markLessonComplete: (lessonId: string) => Promise<void>;
  submitQuizScore: (quizId: string, score: number) => Promise<void>;
  markChallengePassed: (challengeId: string) => Promise<void>;
  syncPendingUpdates: () => Promise<void>;
  mergeGuestProgress: () => Promise<void>;
}
```

#### Theme Store

```typescript
interface ThemeState {
  theme: "light" | "dark";
  isLoaded: boolean;
  toggleTheme: () => void;
  setTheme: (theme: "light" | "dark") => void;
  loadPersistedTheme: () => void;
  persistTheme: (theme: "light" | "dark") => Promise<void>;
}
```

#### Editor Store

```typescript
interface EditorState {
  code: string;
  originalCode: string;
  isExecuting: boolean;
  output: CodeRunnerResult | null;
  streamingOutput: string[]; // oqimli natija
  setCode: (code: string) => void;
  resetCode: () => void;
  execute: () => Promise<void>;
  cancelExecution: () => void;
}
```

#### Quiz Store

```typescript
interface QuizState {
  currentQuiz: Quiz | null;
  currentQuestionIndex: number;
  answers: Map<string, string>; // questionId -> selectedOptionId
  result: QuizResult | null;
  isSubmitting: boolean;
  selectAnswer: (questionId: string, optionId: string) => void;
  submitAnswer: () => void;
  nextQuestion: () => void;
  submitQuiz: () => Promise<void>;
  resetQuiz: () => void;
}
```

### Theme tizimi (Dark/Light)

Theme tizimi Tailwind CSS `dark` class strategiyasi va CSS custom properties asosida ishlaydi:

```css
/* globals.css */
@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    --secondary: 210 40% 96.1%;
    /* ... boshqa tokenlar */
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --primary: 217.2 91.2% 59.8%;
    --secondary: 217.2 32.6% 17.5%;
    /* ... boshqa tokenlar */
  }
}
```

**Theme aniqlash tartibi:**
1. Avval server-side cookie dan o'qish (SSR flash oldini olish)
2. Agar cookie bo'lmasa — `prefers-color-scheme` media query
3. Agar media query ham aniqlanmasa — `light` default

### API Routes dizayni

| Endpoint | Method | Tavsif |
|----------|--------|--------|
| `/api/auth/register` | POST | Yangi hisob yaratish |
| `/api/auth/login` | POST | Tizimga kirish |
| `/api/auth/logout` | POST | Sessiyani tugatish |
| `/api/lessons` | GET | Barcha modullar va darslar ro'yxati |
| `/api/lessons/[slug]` | GET | Bitta dars kontenti |
| `/api/quizzes/[id]` | GET | Quiz savollari |
| `/api/quizzes/[id]/submit` | POST | Quiz javoblarini yuborish |
| `/api/challenges/[id]` | GET | Challenge ma'lumotlari |
| `/api/challenges/[id]/submit` | POST | Challenge yechimini yuborish |
| `/api/progress` | GET | Foydalanuvchi progressi |
| `/api/progress` | POST | Progress yangilash |
| `/api/progress/sync` | POST | Guest progress ni merge qilish |
| `/api/theme` | PUT | Theme preferenceni saqlash |

**API Response formati:**

```typescript
// Muvaffaqiyatli javob
interface ApiResponse<T> {
  success: true;
  data: T;
}

// Xato javob
interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string; // foydalanuvchiga ko'rsatiladigan xabar
  };
}
```

**Rate Limiting (Requirement 1.8):**
- Login endpoint: 5 ta urinish / 15 daqiqa / bitta email
- Boshqa API: 100 so'rov / daqiqa / bitta IP

## Data Models

### Prisma Schema

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id             String    @id @default(cuid())
  email          String    @unique
  passwordHash   String
  themePreference String?  @default("system") // "light" | "dark" | "system"
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  loginAttempts  LoginAttempt[]
  lessonProgress LessonProgress[]
  quizProgress   QuizProgress[]
  challengeProgress ChallengeProgress[]

  @@map("users")
}

model LoginAttempt {
  id        String   @id @default(cuid())
  userId    String
  success   Boolean
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, createdAt])
  @@map("login_attempts")
}

model Module {
  id          String   @id @default(cuid())
  title       String
  description String
  orderIndex  Int
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  lessons Lesson[]

  @@unique([orderIndex])
  @@map("modules")
}

model Lesson {
  id          String   @id @default(cuid())
  slug        String   @unique
  title       String
  content     String   // Markdown/rich text content
  codeExamples Json?   // [{code: string, title: string}]
  orderIndex  Int
  isPublic    Boolean  @default(false)
  moduleId    String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  module   Module          @relation(fields: [moduleId], references: [id], onDelete: Cascade)
  progress LessonProgress[]
  quizzes  Quiz[]
  challenges Challenge[]

  @@unique([moduleId, orderIndex])
  @@map("lessons")
}

model Quiz {
  id        String   @id @default(cuid())
  title     String
  lessonId  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  lesson    Lesson         @relation(fields: [lessonId], references: [id], onDelete: Cascade)
  questions QuizQuestion[]
  progress  QuizProgress[]

  @@map("quizzes")
}

model QuizQuestion {
  id         String @id @default(cuid())
  text       String
  orderIndex Int
  quizId     String

  quiz    Quiz         @relation(fields: [quizId], references: [id], onDelete: Cascade)
  options QuizOption[]

  @@unique([quizId, orderIndex])
  @@map("quiz_questions")
}

model QuizOption {
  id         String  @id @default(cuid())
  text       String
  isCorrect  Boolean @default(false)
  questionId String

  question QuizQuestion @relation(fields: [questionId], references: [id], onDelete: Cascade)

  @@map("quiz_options")
}

model Challenge {
  id          String  @id @default(cuid())
  title       String
  description String
  starterCode String
  hint        String?
  lessonId    String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  lesson    Lesson             @relation(fields: [lessonId], references: [id], onDelete: Cascade)
  testCases TestCase[]
  progress  ChallengeProgress[]

  @@map("challenges")
}

model TestCase {
  id             String @id @default(cuid())
  input          String
  expectedOutput String
  orderIndex     Int
  challengeId    String

  challenge Challenge @relation(fields: [challengeId], references: [id], onDelete: Cascade)

  @@unique([challengeId, orderIndex])
  @@map("test_cases")
}

model LessonProgress {
  id          String   @id @default(cuid())
  userId      String
  lessonId    String
  completed   Boolean  @default(false)
  completedAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  lesson Lesson @relation(fields: [lessonId], references: [id], onDelete: Cascade)

  @@unique([userId, lessonId])
  @@map("lesson_progress")
}

model QuizProgress {
  id          String   @id @default(cuid())
  userId      String
  quizId      String
  score       Int      // 0-100
  completed   Boolean  @default(false)
  completedAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  quiz Quiz @relation(fields: [quizId], references: [id], onDelete: Cascade)

  @@unique([userId, quizId])
  @@map("quiz_progress")
}

model ChallengeProgress {
  id          String   @id @default(cuid())
  userId      String
  challengeId String
  passed      Boolean  @default(false)
  completedAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user      User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  challenge Challenge @relation(fields: [challengeId], references: [id], onDelete: Cascade)

  @@unique([userId, challengeId])
  @@map("challenge_progress")
}
```

### Entity Relationship diagrammasi

```mermaid
erDiagram
    User ||--o{ LessonProgress : "tracks"
    User ||--o{ QuizProgress : "tracks"
    User ||--o{ ChallengeProgress : "tracks"
    User ||--o{ LoginAttempt : "has"
    Module ||--o{ Lesson : "contains"
    Lesson ||--o{ Quiz : "has"
    Lesson ||--o{ Challenge : "has"
    Quiz ||--o{ QuizQuestion : "contains"
    QuizQuestion ||--o{ QuizOption : "has"
    Challenge ||--o{ TestCase : "has"
    Lesson ||--o{ LessonProgress : "tracked_by"
    Quiz ||--o{ QuizProgress : "tracked_by"
    Challenge ||--o{ ChallengeProgress : "tracked_by"
```



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Registration-Login round trip

*For any* valid email (RFC 5322 format) va password (8-128 belgi), ro'yxatdan o'tish va keyin shu credentials bilan tizimga kirish muvaffaqiyatli sessiya yaratishi kerak.

**Validates: Requirements 1.1, 1.3**

### Property 2: Invalid credentials rejection

*For any* ro'yxatdan o'tgan foydalanuvchi, boshqa (noto'g'ri) parol bilan tizimga kirishga urinish har doim rad etilishi kerak va sessiya yaratilmasligi kerak.

**Validates: Requirements 1.4**

### Property 3: Duplicate email rejection

*For any* email, shu email bilan ikkinchi marta ro'yxatdan o'tishga urinish rad etilishi kerak va yangi hisob yaratilmasligi kerak.

**Validates: Requirements 1.2**

### Property 4: Invalid input rejection

*For any* email (RFC 5322 formatiga mos kelmagan) yoki password (8 belgidan kam yoki 128 belgidan ko'p), ro'yxatdan o'tish rad etilishi kerak va xato xabari aniq qaysi maydon noto'g'ri ekanligini ko'rsatishi kerak.

**Validates: Requirements 1.7**

### Property 5: Guest access to public lessons

*For any* `isPublic: true` deb belgilangan dars, autentifikatsiya qilinmagan foydalanuvchi uning mazmuniga kirish imkoniga ega bo'lishi kerak.

**Validates: Requirements 1.6**

### Property 6: Lesson ordering within module

*For any* modul, qaytarilgan darslar ro'yxati `orderIndex` bo'yicha o'sish tartibida saralangan bo'lishi kerak, va barcha `orderIndex` qiymatlari shu modul ichida yagona musbat sonlar bo'lishi kerak.

**Validates: Requirements 2.1, 2.2**

### Property 7: Lesson slug uniqueness

*For any* ikki dars tizimda, ularning `slug` qiymatlari bir-biridan farq qilishi kerak.

**Validates: Requirements 2.6**

### Property 8: Code execution captures output

*For any* `console.log` chaqiruvlarini o'z ichiga olgan JavaScript kodi, code runner shu chiqishni to'g'ri ushlab, qaytarishi kerak.

**Validates: Requirements 3.3**

### Property 9: Output truncation at 1000 lines

*For any* 1000 dan ko'p qator chiqish ishlab chiqaradigan JavaScript kodi, code runner aynan 1000 qator qaytarishi va qisqartirilganlik ko'rsatkichini qo'shishi kerak.

**Validates: Requirements 3.8**

### Property 10: Code reset restores original

*For any* boshlang'ich kod va foydalanuvchi tomonidan kiritilgan tahrir, reset amali boshlang'ich kodni aynan tiklashi kerak.

**Validates: Requirements 3.10**

### Property 11: Runtime error reporting

*For any* ish vaqtida xato chiqaradigan JavaScript kodi, code runner xato turini va xabarini qaytarishi kerak, editor tarkibi esa o'zgarishsiz qolishi kerak.

**Validates: Requirements 3.5**

### Property 12: Sandbox isolation

*For any* sessiya ma'lumotlariga kirish uchun harakat qiladigan kod (document.cookie, localStorage, fetch, XMLHttpRequest), sandbox muhiti kirishni bloklashi yoki undefined qaytarishi kerak.

**Validates: Requirements 3.11**

### Property 13: Quiz question ordering

*For any* viktorina, savollar `orderIndex` bo'yicha o'sish tartibida taqdim etilishi kerak.

**Validates: Requirements 4.1**

### Property 14: Quiz question structure validity

*For any* viktorina savoli, u 2 dan 6 gacha javob varianti va aynan bitta to'g'ri javobga ega bo'lishi kerak.

**Validates: Requirements 4.2**

### Property 15: Quiz answer correctness determination

*For any* savol va tanlangan variant, natija "to'g'ri" bo'lishi faqat va faqat tanlangan variant to'g'ri javob variantiga teng bo'lganda kerak.

**Validates: Requirements 4.3**

### Property 16: Quiz score calculation

*For any* N ta to'g'ri javob va T ta umumiy savollar (T > 0) bo'lgan viktorina, hisoblangan ball `round((N / T) * 100)` ga teng bo'lishi va 0 dan 100 gacha oraliqda bo'lishi kerak.

**Validates: Requirements 4.4**

### Property 17: Progress persistence round trip

*For any* progress yangilanishi (dars tugallash, viktorina bali, mashq muvaffaqiyati), Content_Store ga saqlangandan keyin qayta o'qish aynan shu holatni qaytarishi kerak (completion status, timestamp/score bilan birga).

**Validates: Requirements 5.1, 5.2, 5.3**

### Property 18: Module completion percentage calculation

*For any* T ta dars (T > 0) va C ta tugallangan darsga ega modul, tugallash foizi `round((C / T) * 100)` ga teng bo'lishi kerak. Agar T = 0, foiz 0 bo'lishi kerak.

**Validates: Requirements 5.6, 5.7**

### Property 19: Dashboard displays correct counts

*For any* N ta tugallangan dars, M ta tugallangan viktorina, va P ta muvaffaqiyatli mashqqa ega foydalanuvchi, dashboard aynan shu sonlarni ko'rsatishi kerak.

**Validates: Requirements 5.5**

### Property 20: Guest progress merge on login

*For any* guest progress elementlari to'plami va saqlangan progress elementlari to'plami, birlashtirish natijasi ikkalasining birlashmasini (union) o'z ichiga olishi kerak — har ikkala manbadagi har qanday "tugallangan" element natijada ham "tugallangan" bo'lishi kerak.

**Validates: Requirements 5.9**

### Property 21: Challenge test case evaluation

*For any* yechim kodi va test case, agar yechimning chiqishi kutilgan chiqishga teng bo'lsa natija "pass" bo'lishi kerak, aks holda "fail" bo'lishi kerak.

**Validates: Requirements 6.2**

### Property 22: Challenge pass condition

*For any* topshiriq yechimi natijasi, agar barcha test case lari "pass" holatiga ega bo'lsa, mashq "passed" deb belgilanishi kerak.

**Validates: Requirements 6.3**

### Property 23: Failing test case displays details

*For any* muvaffaqiyatsiz test case (produced output ≠ expected output), natija kirish qiymati (input), kutilgan chiqish (expected output), va ishlab chiqarilgan chiqishni (produced output) o'z ichiga olishi kerak.

**Validates: Requirements 6.5**

### Property 24: Challenge runtime error handling

*For any* test case bajarilishida ish vaqti xatosini chiqaradigan yechim, shu test case "failed" deb belgilanishi va xato turi hamda xabari ko'rsatilishi kerak.

**Validates: Requirements 6.8**

### Property 25: Theme preference round trip

*For any* tema tanlovi ("light" yoki "dark"), saqlash va yangi sessiyada yuklash shu tanlangan temani qo'llashi kerak.

**Validates: Requirements 7.3, 7.4**

### Property 26: Responsive layout no horizontal overflow

*For any* viewport kengligi 360px dan 1920px gacha, sahifa tartibi gorizontal to'lib ketishga (horizontal overflow) olib kelmasligi kerak.

**Validates: Requirements 8.3**

### Property 27: Database error safe response

*For any* bazada yuzaga kelgan xato, API javobi ichki tafsilotlarni (stack trace, SQL, connection string) fosh qilmasligi, faqat umumiy xato xabarini qaytarishi kerak.

**Validates: Requirements 9.4**

### Property 28: Entity ID stability across updates

*For any* kontent entiteti, uning maydonlarini yangilash uning identifikatorini (ID) o'zgartirmasligi kerak.

**Validates: Requirements 9.5**

### Property 29: Content validation rejects missing required fields

*For any* majburiy maydon (title, description, va h.k.) etishmayotgan kontent entiteti, tizim qo'shishni rad etishi va kontentni foydalanish uchun ochmasligi kerak.

**Validates: Requirements 9.6**

## Error Handling

### Xatolarni boshqarish strategiyasi

Platformada xatolar quyidagi darajalarda boshqariladi:

### 1. Client-side xatolar

| Xato turi | Strategiya | Foydalanuvchi tajribasi |
|-----------|-----------|------------------------|
| Network failure | Zustand `pendingUpdates` ga qo'shish, retry | Xato xabari + retry tugmasi, kiritilgan ma'lumotlar saqlanadi |
| Validation error | Forma maydonida inline xabar | Qaysi maydon noto'g'ri ekanligini ko'rsatish |
| Timeout (10s) | Loading indikatorni to'xtatish | Timeout xabari + retry tugmasi |
| Code execution error | Output panelda ko'rsatish | Xato turi va xabari, editor kodi saqlanadi |

### 2. Server-side xatolar

| Xato turi | HTTP Status | Response |
|-----------|-------------|----------|
| Validation failure | 400 | `{ success: false, error: { code: "VALIDATION_ERROR", message: "..." } }` |
| Authentication failure | 401 | `{ success: false, error: { code: "AUTH_ERROR", message: "..." } }` |
| Account locked | 429 | `{ success: false, error: { code: "ACCOUNT_LOCKED", message: "..." } }` |
| Not found | 404 | `{ success: false, error: { code: "NOT_FOUND", message: "..." } }` |
| Database error | 500 | `{ success: false, error: { code: "SERVER_ERROR", message: "..." } }` — ichki tafsilotlar yashirin |
| Rate limit | 429 | `{ success: false, error: { code: "RATE_LIMITED", message: "..." } }` |

### 3. Retry strategiyasi

```typescript
// Progress va theme saqlash uchun retry logic
interface RetryConfig {
  maxRetries: 3;
  backoffMs: [1000, 2000, 4000]; // exponential backoff
  retryableErrors: ["NETWORK_ERROR", "SERVER_ERROR"];
}
```

**Progress Tracker resilience:**
- Agar saqlash muvaffaqiyatsiz bo'lsa — lokal holatda saqlab, navbatga qo'yiladi
- Navbatdagi elementlar keyingi muvaffaqiyatli API chaqiruvida yuboriladi
- Guest foydalanuvchi progressi faqat sessiyada saqlanadi (localStorage)

**Code Runner xatolar:**
- Runtime error → xato turi + xabari ko'rsatiladi, editor tarkibi saqlanadi
- Timeout → 5 soniyadan keyin Worker terminate qilinadi, timeout xabari
- Truncation → 1000 qatordan keyin output kesiladi, ko'rsatkich chiqariladi

### 4. Graceful degradation

- Agar Monaco Editor yuklanmasa → oddiy `<textarea>` fallback
- Agar Framer Motion yuklanmasa → CSS transitions fallback
- Agar tema saqlanmasa → sessiyada ishlaydi, keyingi safar default

## Testing Strategy

### Umumiy yondashuv

Platforma ikki tomonlama sinov strategiyasidan foydalanadi:

1. **Property-based tests (PBT)** — universal xususiyatlarni tasodifiy kiritishlar bilan tekshirish
2. **Unit tests** — aniq misollar, edge case lar va integratsiya nuqtalari uchun

### Property-Based Testing

**Kutubxona:** [fast-check](https://github.com/dubzzz/fast-check) (TypeScript/JavaScript uchun eng yaxshi PBT library)

**Konfiguratsiya:**
- Har bir property test kamida 100 iteratsiya (default: 100)
- Har bir test izoh (comment) bilan design document property ga bog'lanadi
- Tag format: `Feature: javascript-learning-platform, Property {number}: {property_text}`

**PBT bilan qoplanadigan sohalar:**
- Auth validatsiya logikasi (email format, password length)
- Quiz score hisoblash
- Module completion percentage hisoblash
- Code runner output capturing va truncation
- Test case evaluation logikasi
- Progress merge logikasi
- Theme round trip
- Sandbox isolation

### Unit Tests

**Framework:** Vitest (Next.js bilan yaxshi integratsiya)

**Qoplanadigan sohalar:**
- Edge cases: bo'sh quiz, bo'sh modul, timeout, empty submission
- UI komponent render testlari (React Testing Library)
- API route handler testlari
- Error handling scenarios

### Integration Tests

**Qoplanadigan sohalar:**
- Database CRUD operatsiyalari (Prisma + test DB)
- Auth flow (register → login → logout)
- Quiz flow (start → answer → submit → result)
- Challenge flow (open → code → submit → evaluate)
- Progress sync (guest → login → merge)

### Test tuzilmasi

```
__tests__/
├── properties/           # Property-based tests
│   ├── auth.property.ts
│   ├── quiz.property.ts
│   ├── progress.property.ts
│   ├── code-runner.property.ts
│   ├── challenge.property.ts
│   └── content.property.ts
├── unit/                 # Unit tests
│   ├── validators.test.ts
│   ├── quiz-engine.test.ts
│   ├── sandbox.test.ts
│   └── theme.test.ts
├── integration/          # Integration tests
│   ├── auth-flow.test.ts
│   ├── lesson-flow.test.ts
│   └── progress-sync.test.ts
└── setup.ts              # Test utilities va configuration
```

### Test namunasi (PBT)

```typescript
import { fc } from "fast-check";
import { describe, it, expect } from "vitest";
import { calculateQuizScore } from "@/lib/quiz";

describe("Quiz Score Calculation", () => {
  // Feature: javascript-learning-platform, Property 16: Quiz score calculation
  it("should calculate score as round((correct/total)*100) for any valid inputs", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 100 }), // total questions
        fc.integer({ min: 0, max: 100 }), // correct answers
        (total, correct) => {
          // correct <= total constraint
          const actualCorrect = Math.min(correct, total);
          const score = calculateQuizScore(actualCorrect, total);
          const expected = Math.round((actualCorrect / total) * 100);
          expect(score).toBe(expected);
          expect(score).toBeGreaterThanOrEqual(0);
          expect(score).toBeLessThanOrEqual(100);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```
