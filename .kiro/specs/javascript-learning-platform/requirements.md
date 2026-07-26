# Requirements Document

## Introduction

Ushbu hujjat JavaScript o'rganish platformasi (JavaScript Learning Platform) uchun talablarni belgilaydi. Platforma foydalanuvchilarga tuzilgan darslar, Monaco Editor asosidagi interaktiv kod misollari, viktorinalar, mashqlar (challenge) va shaxsiy progress monitoringini taqdim etadi. Maqsad — boshlovchi va o'rta darajadagi dasturchilar uchun zamonaviy, premium darajadagi developer-mahsulot ko'rinishiga ega, kengaytiriladigan va ishlab chiqarishga tayyor (production-ready) o'quv muhitini yaratish.

Texnologik stek: Next.js, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, Zustand, Prisma, PostgreSQL, Monaco Editor. Platforma dark/light rejimni qo'llab-quvvatlaydi. Ushbu hujjat faqat nima qilinishi kerakligini (talablar) belgilaydi; texnik yechimlar design bosqichida ishlab chiqiladi.

## Glossary

- **Learning_Platform**: Barcha modullarni birlashtiruvchi umumiy tizim (darslar, kod muharriri, viktorinalar, progress, mashqlar va UI).
- **Auth_Service**: Foydalanuvchilarni ro'yxatdan o'tkazish, tizimga kirish va sessiyalarni boshqaruvchi komponent.
- **Lesson_Module**: Tuzilgan o'quv kontentini (darslar, bo'limlar, ketma-ketlik) saqlash va ko'rsatish uchun mas'ul komponent.
- **Code_Editor**: Monaco Editor asosida brauzerda JavaScript kodini yozish va ishga tushirish imkonini beruvchi interaktiv komponent.
- **Code_Runner**: Foydalanuvchi yozgan JavaScript kodini izolyatsiya qilingan muhitda bajaruvchi va natijani qaytaruvchi komponent.
- **Quiz_Engine**: Viktorina savollarini ko'rsatuvchi, javoblarni baholovchi va natijalarni hisoblovchi komponent.
- **Progress_Tracker**: Foydalanuvchining dars, viktorina va mashqlar bo'yicha bajarilish holatini saqlovchi va hisoblovchi komponent.
- **Challenge_Engine**: Kod mashqlarini (challenge) taqdim etuvchi, foydalanuvchi yechimini test holatlari (test cases) asosida tekshiruvchi komponent.
- **Theme_Manager**: Dark va light vizual rejimlar o'rtasida almashtirishni boshqaruvchi komponent.
- **Content_Store**: Darslar, viktorinalar va mashqlar ma'lumotlari saqlanadigan PostgreSQL ma'lumotlar bazasi (Prisma orqali boshqariladi).
- **Lesson**: Bitta o'quv birligi; matn, kod misollari va bog'langan viktorina/mashqlardan iborat bo'lishi mumkin.
- **Module**: Mantiqan bog'langan darslar to'plami (o'quv kursi bo'limi).
- **Quiz**: Bir yoki bir nechta savoldan iborat baholash birligi.
- **Challenge**: Foydalanuvchi kod yozib yechishi kerak bo'lgan amaliy topshiriq.
- **Test_Case**: Challenge yechimini tekshirish uchun kiruvchi qiymat va kutilgan natija juftligi.
- **Authenticated_User**: Auth_Service orqali tizimga muvaffaqiyatli kirgan foydalanuvchi.
- **Guest_User**: Tizimga kirmagan (anonim) foydalanuvchi.

## Requirements

### Requirement 1: Foydalanuvchi autentifikatsiyasi

**User Story:** Foydalanuvchi sifatida men hisob yaratib tizimga kirishni xohlayman, shunda mening o'quv progressim saqlanadi va qurilmalar o'rtasida sinxronlanadi.

#### Acceptance Criteria

1. WHEN a visitor submits a registration form with an email in valid RFC 5322 format and a password between 8 and 128 characters, THE Auth_Service SHALL create a new user account and start an authenticated session within 2 seconds.
2. IF a visitor submits a registration form with an email that already exists in the Content_Store, THEN THE Auth_Service SHALL reject the registration, SHALL NOT create a user account, and SHALL return a message indicating that the email is already in use.
3. WHEN an Authenticated_User submits login credentials that match a stored account, THE Auth_Service SHALL start an authenticated session within 2 seconds.
4. IF a user submits login credentials that do not match a stored account, THEN THE Auth_Service SHALL reject the login attempt, SHALL NOT start an authenticated session, and SHALL return an authentication error message indicating that the credentials are invalid.
5. WHEN an Authenticated_User requests to log out, THE Auth_Service SHALL terminate the active session and return the user to the Guest_User state.
6. WHILE a user is in the Guest_User state, THE Learning_Platform SHALL allow read access to Lesson content marked as publicly available.
7. IF a visitor submits a registration form with an email that is not in valid RFC 5322 format or with a password shorter than 8 characters or longer than 128 characters, THEN THE Auth_Service SHALL reject the registration, SHALL NOT create a user account, and SHALL return an error message indicating the specific invalid field.
8. IF a user submits non-matching login credentials 5 consecutive times within a 15-minute window for the same account, THEN THE Auth_Service SHALL lock that account for 15 minutes, SHALL reject further login attempts during the lock period, and SHALL return an error message indicating that the account is temporarily locked.

### Requirement 2: Tuzilgan darslar (Lessons)

**User Story:** O'rganuvchi sifatida men tuzilgan va ketma-ket darslarni ko'rishni xohlayman, shunda mavzularni mantiqiy tartibda o'rganaman.

#### Acceptance Criteria

1. THE Lesson_Module SHALL associate each Lesson with exactly one parent Module and assign each Lesson an order index that is a positive integer unique among the Lessons of that parent Module.
2. WHEN an Authenticated_User opens a Module, THE Lesson_Module SHALL display the contained Lessons in ascending order of the order index.
3. WHEN a user selects a Lesson, THE Lesson_Module SHALL render the Lesson content including formatted text and embedded code examples within 2 seconds.
4. IF a user requests a Lesson that does not exist in the Content_Store, THEN THE Lesson_Module SHALL display a message indicating that the requested Lesson was not found and SHALL provide a link to the parent Module overview.
5. WHEN an Authenticated_User opens a Lesson, THE Lesson_Module SHALL display the completion status of that Lesson for the current user as either completed or not completed.
6. THE Lesson_Module SHALL identify each Lesson with a slug that is unique across the Learning_Platform for navigation and linking.

### Requirement 3: Interaktiv kod muharriri (Monaco Editor)

**User Story:** O'rganuvchi sifatida men dars ichida JavaScript kodini yozib ishga tushirishni xohlayman, shunda tushunchalarni amalda sinab ko'raman.

#### Acceptance Criteria

1. WHEN a Lesson containing a code example is displayed, THE Code_Editor SHALL render an editable JavaScript editor, supporting up to 10,000 characters of text, pre-filled with the example source code.
2. THE Code_Editor SHALL provide JavaScript syntax highlighting and line numbers for all displayed code.
3. WHEN an Authenticated_User triggers code execution, THE Code_Runner SHALL execute the submitted JavaScript code and display the produced output within 3 seconds after the code completes execution.
4. WHEN the submitted code completes execution producing no output, THE Code_Runner SHALL display an indication that the execution produced no output.
5. IF the submitted code throws a runtime error during execution, THEN THE Code_Runner SHALL display the error message and the error type to the user and SHALL retain the editor content unchanged.
6. IF the submitted code does not finish executing within 5 seconds, THEN THE Code_Runner SHALL terminate the execution and display a message indicating that the execution exceeded 5 seconds.
7. WHEN the executing code produces output before execution completes, THE Code_Runner SHALL display the available output without waiting for execution to finish.
8. THE Code_Runner SHALL collect at most 1,000 lines of output per execution and SHALL display an indication when the output is truncated.
9. WHILE an execution is in progress, IF the Authenticated_User triggers a new execution, THEN THE Code_Runner SHALL terminate the in-progress execution before starting the new one.
10. WHEN a user requests to reset a code example, THE Code_Editor SHALL discard all user edits and restore the original example source code.
11. THE Code_Runner SHALL execute submitted code in an isolated context that has no access to the Authenticated_User session data.

### Requirement 4: Viktorinalar (Quizzes)

**User Story:** O'rganuvchi sifatida men dars yakunida viktorina ishlashni xohlayman, shunda o'zlashtirishimni tekshira olaman.

#### Acceptance Criteria

1. WHEN an Authenticated_User starts a Quiz, THE Quiz_Engine SHALL display the Quiz questions one at a time in ascending order of the stored question order index, rendering the first question within 2 seconds.
2. THE Quiz_Engine SHALL support multiple-choice questions where each question presents between 2 and 6 selectable answer options and has exactly one correct answer.
3. WHEN an Authenticated_User selects one answer option and submits it for a question, THE Quiz_Engine SHALL record whether the selected option matches the correct answer for that question.
4. WHEN an Authenticated_User submits the final question of a Quiz, THE Quiz_Engine SHALL calculate a score as the number of correct answers divided by the total number of questions and display the score as a percentage value from 0 to 100 rounded to the nearest whole number.
5. WHEN a Quiz score is calculated, THE Quiz_Engine SHALL display, for each question, whether the submitted answer was correct and show the correct answer.
6. IF an Authenticated_User leaves a Quiz before submitting the final question, THEN THE Quiz_Engine SHALL discard the in-progress answers and mark the Quiz as not completed.
7. WHEN an Authenticated_User completes a Quiz, THE Quiz_Engine SHALL send the score and completion status to the Progress_Tracker.
8. IF an Authenticated_User attempts to submit a question without selecting an answer option, THEN THE Quiz_Engine SHALL reject the submission, retain the current question, and display a message indicating that an answer must be selected before submitting.
9. IF the Quiz_Engine fails to send the score and completion status to the Progress_Tracker after a Quiz is completed, THEN THE Quiz_Engine SHALL retain the calculated score and completion status and queue the transmission for retry.

### Requirement 5: Progress monitoringi (Progress Tracking)

**User Story:** O'rganuvchi sifatida men qaysi darslar, viktorinalar va mashqlarni bajarganimni ko'rishni xohlayman, shunda o'sishimni kuzata olaman.

#### Acceptance Criteria

1. WHEN an Authenticated_User marks a Lesson as completed, THE Progress_Tracker SHALL persist the completion status together with a completion timestamp in the Content_Store within 2 seconds.
2. WHEN an Authenticated_User completes a Quiz, THE Progress_Tracker SHALL persist the Quiz score (as a percentage from 0 to 100) and the completion status in the Content_Store within 2 seconds.
3. WHEN an Authenticated_User passes a Challenge, THE Progress_Tracker SHALL persist the Challenge completion status together with a completion timestamp in the Content_Store within 2 seconds.
4. IF persisting progress to the Content_Store fails, THEN THE Progress_Tracker SHALL retain the progress for the current browser session, display an error message indicating that the progress was not saved, and queue the update for retry.
5. WHEN an Authenticated_User opens the progress dashboard, THE Progress_Tracker SHALL display, within 2 seconds, the count of completed Lessons, the count of completed Quizzes, and the count of passed Challenges for the current user.
6. WHILE a Module contains at least one Lesson, THE Progress_Tracker SHALL calculate the Module completion percentage as the number of completed Lessons in the Module divided by the total number of Lessons in the Module, expressed as a value from 0 to 100 rounded to the nearest integer.
7. IF a Module contains zero Lessons, THEN THE Progress_Tracker SHALL report the Module completion percentage as 0.
8. WHILE a user is in the Guest_User state, THE Progress_Tracker SHALL store progress only for the current browser session and SHALL NOT persist it to the Content_Store.
9. WHEN an Authenticated_User who previously had Guest_User progress logs in, THE Progress_Tracker SHALL merge the session progress into the persisted progress of that user, retaining the completed status for any item that is marked completed in either the session progress or the persisted progress.

### Requirement 6: Mashq topshiriqlari (Challenge Exercises)

**User Story:** O'rganuvchi sifatida men kod mashqlarini yechishni xohlayman, shunda bilimlarimni real masalalarda qo'llay olaman.

#### Acceptance Criteria

1. WHEN an Authenticated_User opens a Challenge, THE Challenge_Engine SHALL display the problem description, starter code, and the number of associated Test_Cases within 2 seconds.
2. WHEN an Authenticated_User submits a Challenge solution, THE Challenge_Engine SHALL execute the solution against all associated Test_Cases and, for each Test_Case, SHALL display a pass result when the solution's produced output equals the Test_Case expected output and a fail result otherwise.
3. WHEN every Test_Case of a Challenge passes for a submitted solution, THE Challenge_Engine SHALL mark the Challenge as passed and notify the Progress_Tracker.
4. IF the Progress_Tracker notification fails after every Test_Case of a Challenge has passed, THEN THE Challenge_Engine SHALL keep the Challenge marked as passed and SHALL retry the notification up to 3 times.
5. IF at least one Test_Case fails for a submitted solution, THEN THE Challenge_Engine SHALL mark the Challenge as not passed and display, for each failing Test_Case, the input, the expected output, and the produced output.
6. IF the execution of a submitted solution against a single Test_Case does not finish within 5 seconds, THEN THE Challenge_Engine SHALL terminate that execution, report a timeout for the affected Test_Case, and mark that Test_Case as failed.
7. WHERE a Challenge defines a hint, THE Challenge_Engine SHALL provide an option for the user to reveal the hint.
8. IF the execution of a submitted solution against a Test_Case throws a runtime error, THEN THE Challenge_Engine SHALL mark that Test_Case as failed and display the error message and the error type to the user.
9. IF an Authenticated_User submits a Challenge solution that contains no code, THEN THE Challenge_Engine SHALL reject the submission and display a message indicating that a solution is required.

### Requirement 7: Dark/Light rejim (Theme)

**User Story:** Foydalanuvchi sifatida men dark va light rejim o'rtasida almashtirishni xohlayman, shunda turli sharoitlarda qulay o'qiy olaman.

#### Acceptance Criteria

1. WHEN a user toggles the theme control, THE Theme_Manager SHALL switch the active theme between dark and light within 300 milliseconds.
2. THE Theme_Manager SHALL apply the active theme to every Learning_Platform page and UI component without requiring a page reload.
3. WHEN an Authenticated_User selects a theme, THE Theme_Manager SHALL persist the selected theme preference.
4. WHEN an Authenticated_User starts a new session, THE Theme_Manager SHALL apply the persisted theme preference.
5. IF persisting the theme preference fails, THEN THE Theme_Manager SHALL retain the selected theme for the current session and display an error indication to the user.
6. WHERE no stored theme preference exists for a user, THE Theme_Manager SHALL apply the theme that matches the operating system preference of the user.
7. IF the operating system theme preference cannot be determined, THEN THE Theme_Manager SHALL apply the light theme as the default.

### Requirement 8: Premium developer-mahsulot UI

**User Story:** Foydalanuvchi sifatida men sayqallangan, zamonaviy va responsiv interfeysni xohlayman, shunda platformadan foydalanish yoqimli va ishonchli his etiladi.

#### Acceptance Criteria

1. THE Learning_Platform SHALL render all interface views using the shadcn/ui component library and Tailwind CSS design tokens.
2. WHEN a navigation transition or content state change occurs, THE Learning_Platform SHALL apply Framer Motion animations that complete within 500 milliseconds.
3. THE Learning_Platform SHALL render a responsive layout that supports viewport widths from 360 pixels to 1920 pixels without layout-induced horizontal overflow.
4. WHERE user-generated content exceeds the available width, THE Learning_Platform SHALL contain the overflow within its region using wrapping or scrolling so that the page layout does not overflow horizontally.
5. WHILE content is loading, THE Learning_Platform SHALL display a loading indicator or skeleton placeholder within the loading region within 100 milliseconds of the load beginning and SHALL keep it visible until the content loads or an error state is displayed.
6. IF a page-level operation fails, THEN THE Learning_Platform SHALL display an error state containing an error message indicating the failure and a retry action, and SHALL preserve any user-entered input present on the page.
7. IF content loading does not complete within 10 seconds, THEN THE Learning_Platform SHALL stop the loading indicator and display an error state with a message indicating the timeout and a retry action.
8. WHEN the user activates the retry action, THE Learning_Platform SHALL re-execute the failed operation and replace the error state with either the loaded content or an error state.

### Requirement 9: Kengaytiriluvchi va ishlab chiqarishga tayyor tuzilma

**User Story:** Loyiha egasi sifatida men kengaytiriladigan va ishlab chiqarishga tayyor tuzilmani xohlayman, shunda yangi kontent va funksiyalarni xavfsiz qo'sha olaman.

#### Acceptance Criteria

1. THE Content_Store SHALL persist Modules, Lessons, Quizzes, Challenges, and user progress using a Prisma-managed PostgreSQL schema.
2. WHEN new Lesson, Quiz, or Challenge content is added to the Content_Store, THE Learning_Platform SHALL make the content available on the next content request without requiring code changes or redeployment of the rendering components.
3. THE Learning_Platform SHALL manage client-side application state using Zustand stores.
4. IF a database query fails during a content request, THEN THE Learning_Platform SHALL return an error response with a retry action, leave the persisted data unchanged, and display an error state to the user without exposing internal error details.
5. THE Learning_Platform SHALL define each content entity with an identifier that is unique across the Content_Store and that remains unchanged across content updates, to support linking and referencing across Modules.
6. IF new content is added with a missing required field or an unresolved reference to another content entity, THEN THE Content_Store SHALL reject the addition and SHALL NOT make the content available.
