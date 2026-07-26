import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Ma'lumotlar bazasi to'ldirilmoqda...");

  // Eski ma'lumotlarni tozalash
  await prisma.testCase.deleteMany();
  await prisma.quizOption.deleteMany();
  await prisma.quizQuestion.deleteMany();
  await prisma.challengeProgress.deleteMany();
  await prisma.quizProgress.deleteMany();
  await prisma.lessonProgress.deleteMany();
  await prisma.challenge.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.module.deleteMany();

  // ==========================================
  // MODULE 1: JavaScript ga Kirish
  // ==========================================

  const mod1 = await prisma.module.create({
    data: {
      title: "JavaScript ga Kirish",
      description: "Dasturlash sayohatimiz shu yerdan boshlanadi. JavaScript nima, u qayerda ishlatiladi va qanday ishlashini bilib olamiz.",
      orderIndex: 1,
    },
  });

  // ─────────────────────────────────────────
  // DARS 1.1: JavaScript nima?
  // ─────────────────────────────────────────

  const L1_1 = await prisma.lesson.create({
    data: {
      slug: "what-is-javascript",
      title: "JavaScript nima?",
      content: `# JavaScript nima?

Tasavvur qiling: siz bir veb-saytga kirasiz. Tugmani bosasiz — menyu ochilib tushadi. Formani to'ldirasan — xabar chiqadi: "Muvaffaqiyatli yuborildi!" Bularning barchasi ortida **JavaScript** turadi.

---

## Oddiy qilib aytganda

JavaScript — bu veb-sahifalarga **jon kirituvchi** dasturlash tili.

Agar HTML sahifaning skeleti bo'lsa, CSS uning kiyimi, JavaScript esa uning **miyasi** — u fikrlaydi, qaror qabul qiladi va harakat qiladi.

---

## Qayerda ishlatiladi?

JavaScript juda ko'p joyda ishlatiladi:

- 🌐 **Veb-saytlar** — tugmalar, animatsiyalar, formalar
- 🖥️ **Server** — Node.js yordamida backend yozish
- 📱 **Mobil ilovalar** — React Native bilan
- 🖱️ **Desktop dasturlar** — Electron bilan (VS Code ham shunda yozilgan!)

---

## Birinchi kodingiz

Quyidagi kodni ko'ring:

\`\`\`javascript
console.log("Salom, dunyo!");
\`\`\`

Bu kod ekranga (aniqroq aytganda, konsolga) "Salom, dunyo!" degan yozuvni chiqaradi. Bu sizning birinchi dasturingiz!

---

## Muhim eslatma

JavaScript va Java — bu **ikki alohida til**. Nomlari o'xshash, lekin ular bir-biriga hech qanday aloqasi yo'q. Xuddi "car" va "carpet" so'zlari kabi — birida ikkinchisining izi yo'q.

---

## Xulosa

JavaScript — bu veb-sahifalarga interaktivlik (harakatlanish) qo'shuvchi dasturlash tili. U hozirda dunyodagi eng mashhur tillardan biri va uni o'rganish — zo'r tanlov!`,
      codeExamples: [
        {
          title: "Birinchi dasturingiz",
          code: `// Bu sizning eng birinchi JavaScript kodingiz!
// console.log() — konsolga xabar chiqaradi

console.log("Salom, dunyo!");
console.log("Men JavaScript o'rganmoqdaman!");
console.log("Bu juda qiziqarli!");`
        },
        {
          title: "JavaScript nimalar qila oladi",
          code: `// Hisoblash
console.log(2 + 2);        // 4
console.log(100 - 37);     // 63

// Matnlarni birlashtirish
console.log("Salom" + " " + "JavaScript!");

// Savolga javob berish
console.log(10 > 5);   // true (ha, 10 kattaroq)
console.log(3 > 100);  // false (yo'q, 3 kichikroq)`
        }
      ],
      orderIndex: 1,
      isPublic: true,
      moduleId: mod1.id,
    },
  });

  await prisma.quiz.create({
    data: {
      title: "JavaScript nima? — Viktorina",
      lessonId: L1_1.id,
      questions: {
        create: [
          { text: "JavaScript ning asosiy vazifasi nima?", orderIndex: 1, options: { create: [
            { text: "Sahifa rangini o'zgartirish", isCorrect: false },
            { text: "Veb-sahifaga interaktivlik (harakat) qo'shish", isCorrect: true },
            { text: "Internetga ulanish", isCorrect: false },
            { text: "Kompyuterni tezlashtirish", isCorrect: false },
          ]}},
          { text: "JavaScript va Java — bu...", orderIndex: 2, options: { create: [
            { text: "Bir xil til", isCorrect: false },
            { text: "Java ning yangi versiyasi", isCorrect: false },
            { text: "Ikki alohida, aloqasiz til", isCorrect: true },
            { text: "Bitta kompaniya mahsuloti", isCorrect: false },
          ]}},
          { text: "Qaysi biri JavaScript bilan yasalgan?", orderIndex: 3, options: { create: [
            { text: "Microsoft Word", isCorrect: false },
            { text: "VS Code (Electron)", isCorrect: true },
            { text: "Adobe Photoshop", isCorrect: false },
            { text: "Windows operatsion tizimi", isCorrect: false },
          ]}},
          { text: "HTML, CSS va JavaScript — ularning farqi?", orderIndex: 4, options: { create: [
            { text: "Barchasi bir xil vazifa bajaradi", isCorrect: false },
            { text: "HTML — skelet, CSS — kiyim, JS — miya", isCorrect: true },
            { text: "Faqat bittasi kerak, qolganlari keraksiz", isCorrect: false },
            { text: "CSS eng muhimi", isCorrect: false },
          ]}},
          { text: "console.log('Salom') nima qiladi?", orderIndex: 5, options: { create: [
            { text: "Ekranga oyna (popup) chiqaradi", isCorrect: false },
            { text: "Konsolga 'Salom' yozuvini chiqaradi", isCorrect: true },
            { text: "Faylga yozadi", isCorrect: false },
            { text: "Sahifaga matn qo'shadi", isCorrect: false },
          ]}},
        ],
      },
    },
  });

  await prisma.challenge.create({
    data: {
      title: "O'zingizni tanishtiring!",
      description: `## Topshiriq

\`tanishtir\` funksiyasini yozing. U ismingizni qabul qilib, salomlashish xabarini qaytarsin.

**Qaytarish formati:** \`"Salom! Mening ismim [ism]. Men JavaScript o'rganmoqdaman!"\`

### Misollar:
\`\`\`javascript
tanishtir("Ali")     // "Salom! Mening ismim Ali. Men JavaScript o'rganmoqdaman!"
tanishtir("Madina")  // "Salom! Mening ismim Madina. Men JavaScript o'rganmoqdaman!"
\`\`\``,
      starterCode: `function tanishtir(ism) {
  // Shu yerga kod yozing
  // Matnlarni + bilan birlashtirishingiz mumkin
  
}`,
      hint: 'return "Salom! Mening ismim " + ism + ". Men JavaScript o\'rganmoqdaman!";',
      lessonId: L1_1.id,
      testCases: { create: [
        { input: 'tanishtir("Ali")', expectedOutput: "Salom! Mening ismim Ali. Men JavaScript o'rganmoqdaman!", orderIndex: 1 },
        { input: 'tanishtir("Madina")', expectedOutput: "Salom! Mening ismim Madina. Men JavaScript o'rganmoqdaman!", orderIndex: 2 },
        { input: 'tanishtir("Sardor")', expectedOutput: "Salom! Mening ismim Sardor. Men JavaScript o'rganmoqdaman!", orderIndex: 3 },
      ]},
    },
  });

  // ─────────────────────────────────────────
  // DARS 1.2: Console
  // ─────────────────────────────────────────

  const L1_2 = await prisma.lesson.create({
    data: {
      slug: "console",
      title: "Console — sizning yordamchingiz",
      content: `# Console — sizning yordamchingiz

Yangi ovqat tayyorlayotganda, har qadamda tatib ko'rasiz — "tuz yetarli mi? Maza bormi?" Dasturlashda ham xuddi shunday — siz kodingiz to'g'ri ishlayotganini **tekshirib** ko'rishingiz kerak.

Buning uchun \`console.log()\` bor.

---

## console.log() nima qiladi?

U sizga "qara, hozir kodda nima bo'lyapti" deb ko'rsatadi. Siz unga nima bersangiz — ekranga chiqaradi.

\`\`\`javascript
console.log("Salom!");     // Matn chiqaradi
console.log(42);           // Son chiqaradi
console.log(true);         // true yoki false chiqaradi
\`\`\`

---

## Bir nechta narsani birdan chiqarish

Vergul bilan ajrating — hammasi bitta qatorda chiqadi:

\`\`\`javascript
console.log("Mening yoshim:", 25);
// Natija: Mening yoshim: 25
\`\`\`

---

## Boshqa foydali console buyruqlari

| Buyruq | Nima qiladi | Qachon ishlatiladi |
|--------|------------|-------------------|
| \`console.log()\` | Oddiy xabar | Har doim |
| \`console.warn()\` | Ogohlantirish (sariq) | Ehtimoliy muammo |
| \`console.error()\` | Xato (qizil) | Xatolik yuz berganda |
| \`console.clear()\` | Konsolni tozalash | Tartibga keltirish |

---

## Amaliy maslahat

Agar kodingiz kutganingizdek ishlamasa:
1. Shubhali joyga \`console.log()\` qo'ying
2. Natijani tekshiring
3. Muammoni toping

Bu usul **debugging** deyiladi — har bir dasturchi har kuni shu ishni qiladi!

---

## Xulosa

\`console.log()\` — sizning eng yaqin do'stingiz dasturlashda. Har qanday qiymatni tekshirish uchun ishlating. Oddiy va juda foydali!`,
      codeExamples: [
        {
          title: "Asosiy console.log()",
          code: `// Matn (string) chiqarish
console.log("Assalomu alaykum!");

// Son (number) chiqarish
console.log(2024);
console.log(3.14);

// Bir nechta narsa birdan
console.log("Javob:", 2 + 2);
console.log("Ism:", "Ali", "| Yosh:", 25);`
        },
        {
          title: "Debugging misoli",
          code: `// Kodni qadamba-qadam tekshirish
let narx = 100;
console.log("Boshlang'ich narx:", narx);

let chegirma = 20;
console.log("Chegirma:", chegirma, "%");

let yakuniy = narx - (narx * chegirma / 100);
console.log("Yakuniy narx:", yakuniy);
// Boshlang'ich narx: 100
// Chegirma: 20 %
// Yakuniy narx: 80`
        }
      ],
      orderIndex: 2,
      isPublic: true,
      moduleId: mod1.id,
    },
  });

  await prisma.quiz.create({
    data: { title: "Console — Viktorina", lessonId: L1_2.id, questions: { create: [
      { text: "console.log() nima uchun ishlatiladi?", orderIndex: 1, options: { create: [
        { text: "Faylga yozish uchun", isCorrect: false },
        { text: "Konsolda ma'lumotni ko'rish uchun", isCorrect: true },
        { text: "Sahifaga matn chiqarish uchun", isCorrect: false },
        { text: "Internet bilan bog'lanish uchun", isCorrect: false },
      ]}},
      { text: "console.log('a', 'b', 'c') ning natijasi nima?", orderIndex: 2, options: { create: [
        { text: "abc", isCorrect: false },
        { text: "a b c", isCorrect: true },
        { text: "Xato beradi", isCorrect: false },
        { text: "'a', 'b', 'c'", isCorrect: false },
      ]}},
      { text: "console.error() qanday rangda ko'rinadi?", orderIndex: 3, options: { create: [
        { text: "Yashil", isCorrect: false },
        { text: "Qizil", isCorrect: true },
        { text: "Ko'k", isCorrect: false },
        { text: "Oq", isCorrect: false },
      ]}},
      { text: "Debugging nima?", orderIndex: 4, options: { create: [
        { text: "Yangi funksiya yaratish", isCorrect: false },
        { text: "Koddagi xatolarni topish va tuzatish", isCorrect: true },
        { text: "Dasturni o'chirish", isCorrect: false },
        { text: "Internetga ulanish", isCorrect: false },
      ]}},
      { text: "console.log(5 + 3) nima chiqaradi?", orderIndex: 5, options: { create: [
        { text: "'5 + 3'", isCorrect: false },
        { text: "8", isCorrect: true },
        { text: "53", isCorrect: false },
        { text: "Xato", isCorrect: false },
      ]}},
    ]}},
  });

  await prisma.challenge.create({
    data: {
      title: "Hisob-kitob natijasi",
      description: `## Topshiriq

\`hisob\` funksiyasini yozing. U ikki son qabul qilib, ularning yig'indisini matn bilan birga qaytarsin.

**Format:** \`"[a] + [b] = [natija]"\`

### Misollar:
\`\`\`javascript
hisob(3, 5)   // "3 + 5 = 8"
hisob(10, 20) // "10 + 20 = 30"
\`\`\``,
      starterCode: `function hisob(a, b) {
  // a va b ni qo'shing
  // natijani formatlang va qaytaring
  
}`,
      hint: 'return a + " + " + b + " = " + (a + b); — qavsga e\'tibor bering!',
      lessonId: L1_2.id,
      testCases: { create: [
        { input: "hisob(3, 5)", expectedOutput: "3 + 5 = 8", orderIndex: 1 },
        { input: "hisob(10, 20)", expectedOutput: "10 + 20 = 30", orderIndex: 2 },
        { input: "hisob(0, 0)", expectedOutput: "0 + 0 = 0", orderIndex: 3 },
      ]},
    },
  });

  // ─────────────────────────────────────────
  // DARS 1.3: O'zgaruvchilar
  // ─────────────────────────────────────────

  const L1_3 = await prisma.lesson.create({
    data: {
      slug: "variables",
      title: "O'zgaruvchilar — ma'lumot saqlash",
      content: `# O'zgaruvchilar — ma'lumot saqlash

Tasavvur qiling: sizda bir nechta quti bor. Har bir qutiga biror narsa solasiz — biriga ism, biriga yosh, biriga telefon raqami. Keyin kerak bo'lganda qutidan olasiz.

Dasturlashda bu qutilar — **o'zgaruvchilar** (variables).

---

## O'zgaruvchi yaratish

\`\`\`javascript
let ism = "Ali";
\`\`\`

Bu qatorda nima bo'lyapti:
- \`let\` — "yangi quti yarataman" degani
- \`ism\` — qutining nomi (keyinroq shu nom bilan topamiz)
- \`=\` — "ichiga shuni sol" degani
- \`"Ali"\` — qutiga solingan narsa (qiymat)

---

## let va const — ikki xil quti

### let — qayta almashtirish mumkin

\`\`\`javascript
let yosh = 25;
yosh = 26;  // Muammo yo'q! Yangi qiymat berdik
\`\`\`

### const — bir marta solib, boshqa o'zgartirib bo'lmaydi

\`\`\`javascript
const tugYili = 1995;
tugYili = 2000;  // ❌ XATO! const ni o'zgartirib bo'lmaydi
\`\`\`

**Oddiy qoida:** Agar qiymat hech qachon o'zgarmaydigan bo'lsa — \`const\` ishlating. O'zgarishi mumkin bo'lsa — \`let\`.

---

## Nom berish qoidalari

✅ **To'g'ri:**
- \`userAge\` — tushunarli
- \`firstName\` — aniq
- \`totalPrice\` — mazmunli

❌ **Noto'g'ri:**
- \`x\` — nima ekanligi noma'lum
- \`123abc\` — raqam bilan boshlanmaydi
- \`my-name\` — chiziqcha ishlatib bo'lmaydi

**Maslahat:** O'zgaruvchi nomini o'qib, "bu nima saqlaydi?" degan savolga javob berishingiz kerak.

---

## var ni ishlatmang!

Eski kodlarda \`var\` uchraydi. U ishlaydi, lekin g'alati muammolar keltirib chiqaradi. Bugungi kunda faqat \`let\` va \`const\` ishlating.

---

## Xulosa

O'zgaruvchi — bu ma'lumot saqlash uchun nom berilgan quti. \`const\` ni default sifatida ishlating, o'zgarishi kerak bo'lganda \`let\` ga o'ting. Mazmunli nom bering!`,
      codeExamples: [
        {
          title: "let va const ishlatish",
          code: `// let — o'zgarishi mumkin
let ism = "Sardor";
console.log(ism);   // "Sardor"

ism = "Ali";        // o'zgartirdik
console.log(ism);   // "Ali"

// const — o'zgartrib bo'lmaydi
const PI = 3.14159;
console.log(PI);    // 3.14159

// Bir nechta o'zgaruvchi
let x = 10;
let y = 20;
let yigindi = x + y;
console.log(yigindi);  // 30`
        },
        {
          title: "Yaxshi nomlash",
          code: `// ✅ Yaxshi — nimani saqlayotgani tushunarli
const maxTalabalar = 30;
let hozirgiTalabalar = 25;
let boshJoylar = maxTalabalar - hozirgiTalabalar;

console.log("Guruhda joy:", boshJoylar); // 5

// ✅ Boolean uchun is/has bilan nomlash
let isOnline = true;
let hasPermission = false;

console.log("Online:", isOnline);     // true
console.log("Ruxsat:", hasPermission); // false`
        }
      ],
      orderIndex: 3,
      isPublic: true,
      moduleId: mod1.id,
    },
  });

  await prisma.quiz.create({ data: { title: "O'zgaruvchilar — Viktorina", lessonId: L1_3.id, questions: { create: [
    { text: "const bilan yaratilgan o'zgaruvchini o'zgartirish mumkinmi?", orderIndex: 1, options: { create: [
      { text: "Ha", isCorrect: false }, { text: "Yo'q, xato beradi", isCorrect: true }, { text: "Ba'zan", isCorrect: false }, { text: "Faqat sonlarni", isCorrect: false },
    ]}},
    { text: "Quyidagilardan qaysi biri TO'G'RI o'zgaruvchi nomi?", orderIndex: 2, options: { create: [
      { text: "2name", isCorrect: false }, { text: "user-age", isCorrect: false }, { text: "userName", isCorrect: true }, { text: "my name", isCorrect: false },
    ]}},
    { text: "let yoki const — qaysi birini default ishlatish kerak?", orderIndex: 3, options: { create: [
      { text: "let", isCorrect: false }, { text: "const", isCorrect: true }, { text: "var", isCorrect: false }, { text: "Farqi yo'q", isCorrect: false },
    ]}},
    { text: "let x = 5; let y = x + 2; console.log(y) — natija?", orderIndex: 4, options: { create: [
      { text: "5", isCorrect: false }, { text: "7", isCorrect: true }, { text: "x + 2", isCorrect: false }, { text: "Xato", isCorrect: false },
    ]}},
    { text: "Nima uchun var ni ishlatmaslik kerak?", orderIndex: 5, options: { create: [
      { text: "Ishlmaydi", isCorrect: false }, { text: "G'alati muammolar keltirib chiqaradi", isCorrect: true }, { text: "Juda sekin", isCorrect: false }, { text: "Yangi brauzerlar tanimaydi", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "To'rtburchak yuzi",
    description: `## Topshiriq\n\n\`yuzHisoblash\` funksiyasini yozing. U eni va bo'yini qabul qilib, to'rtburchak yuzini qaytarsin.\n\n**Formula:** yuz = en × bo'y\n\n### Misollar:\n\`\`\`javascript\nyuzHisoblash(5, 3)   // 15\nyuzHisoblash(10, 4)  // 40\nyuzHisoblash(7, 7)   // 49\n\`\`\``,
    starterCode: "function yuzHisoblash(en, boy) {\n  // en va boy ni ko'paytirib qaytaring\n  \n}",
    hint: "return en * boy;", lessonId: L1_3.id,
    testCases: { create: [
      { input: "yuzHisoblash(5, 3)", expectedOutput: "15", orderIndex: 1 },
      { input: "yuzHisoblash(10, 4)", expectedOutput: "40", orderIndex: 2 },
      { input: "yuzHisoblash(7, 7)", expectedOutput: "49", orderIndex: 3 },
    ]},
  }});

  // ─────────────────────────────────────────
  // DARS 1.4: Ma'lumot turlari (Data Types)
  // ─────────────────────────────────────────

  const L1_4 = await prisma.lesson.create({
    data: {
      slug: "data-types",
      title: "Ma'lumot turlari (Data Types)",
      content: `# Ma'lumot turlari (Data Types)

Tasavvur qiling: sizda turli xil qutilar bor. Biriga kitob solasiz, biriga mevalar, biriga raqamlar yozilgan qog'ozlar. Har bir qutining o'z turi bor — nima saqlashga mo'ljallangani belgilangan.

JavaScript da ham xuddi shunday — har bir ma'lumotning **turi** bor.

---

## Asosiy turlar

### 1. String (Matn) 📝

Qo'shtirnoq ichidagi har qanday yozuv:

\\\`\\\`\\\`javascript
let ism = "Ali";
let gap = 'Salom dunyo!';
let shablon = \\\`Mening ismim \\\${ism}\\\`;
\\\`\\\`\\\`

### 2. Number (Son) 🔢

Butun sonlar va o'nli kasrlar — barchasi number:

\\\`\\\`\\\`javascript
let yosh = 25;
let pi = 3.14;
let manfiy = -10;
\\\`\\\`\\\`

### 3. Boolean (Ha/Yo'q) ✅

Faqat ikki qiymat: \\\`true\\\` yoki \\\`false\\\`:

\\\`\\\`\\\`javascript
let isOnline = true;
let isTugatilgan = false;
\\\`\\\`\\\`

### 4. Undefined (Aniqlanmagan)

O'zgaruvchi yaratilgan, lekin qiymat berilmagan:

\\\`\\\`\\\`javascript
let narsalar;
console.log(narsalar); // undefined
\\\`\\\`\\\`

### 5. Null (Bo'sh/Hech narsa)

Ataylab "hech narsa yo'q" degan qiymat:

\\\`\\\`\\\`javascript
let javob = null; // hozircha javob yo'q
\\\`\\\`\\\`

---

## typeof operatori

Turni bilish uchun \\\`typeof\\\` ishlating:

\\\`\\\`\\\`javascript
console.log(typeof "salom"); // "string"
console.log(typeof 42);      // "number"
console.log(typeof true);    // "boolean"
\\\`\\\`\\\`

---

## Xulosa

JavaScript da 7 ta asosiy tur bor. Eng ko'p ishlatiladiganlari: string, number, boolean. Turni bilish — xatolardan qochish demak!`,
      codeExamples: [
        {
          title: "Asosiy turlar",
          code: `// String — matn
let ism = "Sardor";
let salom = 'Assalomu alaykum!';
console.log(typeof ism); // "string"

// Number — son
let yosh = 20;
let narx = 9.99;
console.log(typeof yosh); // "number"

// Boolean — ha/yo'q
let isStudent = true;
console.log(typeof isStudent); // "boolean"

// Undefined va Null
let noma = undefined;
let bosh = null;
console.log(typeof noma); // "undefined"
console.log(typeof bosh); // "object" (JS ning eski xatosi)`
        },
        {
          title: "typeof bilan ishlash",
          code: `// Qiymatlarning turini tekshiramiz
let a = "Hello";
let b = 100;
let c = true;
let d = null;
let e = undefined;

console.log(a, "->", typeof a); // "string"
console.log(b, "->", typeof b); // "number"
console.log(c, "->", typeof c); // "boolean"
console.log(d, "->", typeof d); // "object"
console.log(e, "->", typeof e); // "undefined"`
        }
      ],
      orderIndex: 4,
      isPublic: true,
      moduleId: mod1.id,
    },
  });

  await prisma.quiz.create({ data: { title: "Ma'lumot turlari — Viktorina", lessonId: L1_4.id, questions: { create: [
    { text: "typeof 'salom' ning natijasi nima?", orderIndex: 1, options: { create: [
      { text: "number", isCorrect: false }, { text: "string", isCorrect: true }, { text: "text", isCorrect: false }, { text: "word", isCorrect: false },
    ]}},
    { text: "Quyidagilardan qaysi biri boolean?", orderIndex: 2, options: { create: [
      { text: "\"true\"", isCorrect: false }, { text: "1", isCorrect: false }, { text: "true", isCorrect: true }, { text: "yes", isCorrect: false },
    ]}},
    { text: "let x; — x ning qiymati nima?", orderIndex: 3, options: { create: [
      { text: "0", isCorrect: false }, { text: "null", isCorrect: false }, { text: "undefined", isCorrect: true }, { text: "\"\"", isCorrect: false },
    ]}},
    { text: "typeof null ning natijasi nima?", orderIndex: 4, options: { create: [
      { text: "null", isCorrect: false }, { text: "undefined", isCorrect: false }, { text: "object", isCorrect: true }, { text: "boolean", isCorrect: false },
    ]}},
    { text: "Qaysi biri Number turiga kiradi?", orderIndex: 5, options: { create: [
      { text: "\"25\"", isCorrect: false }, { text: "true", isCorrect: false }, { text: "null", isCorrect: false }, { text: "3.14", isCorrect: true },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Turni aniqlang",
    description: `## Topshiriq\n\n\`turniAniqla\` funksiyasini yozing. U biror qiymat qabul qilib, uning turini qaytarsin.\n\n**Qaytarish:** typeof natijasi (string sifatida)\n\n### Misollar:\n\`\`\`javascript\nturniAniqla("salom")  // "string"\nturniAniqla(42)       // "number"\nturniAniqla(true)     // "boolean"\n\`\`\``,
    starterCode: "function turniAniqla(qiymat) {\n  // typeof dan foydalaning\n  \n}",
    hint: "return typeof qiymat;", lessonId: L1_4.id,
    testCases: { create: [
      { input: 'turniAniqla("salom")', expectedOutput: "string", orderIndex: 1 },
      { input: "turniAniqla(42)", expectedOutput: "number", orderIndex: 2 },
      { input: "turniAniqla(true)", expectedOutput: "boolean", orderIndex: 3 },
    ]},
  }});

  // ─────────────────────────────────────────
  // DARS 1.5: Operatorlar (Operators)
  // ─────────────────────────────────────────

  const L1_5 = await prisma.lesson.create({
    data: {
      slug: "operators",
      title: "Operatorlar (Operators)",
      content: `# Operatorlar (Operators)

Tasavvur qiling: siz kalkulyator ishlatmoqdasiz. Tugmalarni bosasiz — qo'shish, ayirish, ko'paytirish. Dasturlashda bu tugmalar **operatorlar** deyiladi.

---

## Arifmetik operatorlar 🧮

| Operator | Nomi | Misol | Natija |
|----------|------|-------|--------|
| + | Qo'shish | 5 + 3 | 8 |
| - | Ayirish | 10 - 4 | 6 |
| * | Ko'paytirish | 3 * 4 | 12 |
| / | Bo'lish | 15 / 3 | 5 |
| % | Qoldiq | 10 % 3 | 1 |
| ** | Daraja | 2 ** 3 | 8 |

---

## Taqqoslash operatorlari ⚖️

Natija har doim \\\`true\\\` yoki \\\`false\\\`:

\\\`\\\`\\\`javascript
console.log(5 > 3);   // true
console.log(5 < 3);   // false
console.log(5 >= 5);  // true
console.log(5 === 5); // true (qat'iy teng)
console.log(5 !== 3); // true (teng emas)
\\\`\\\`\\\`

⚠️ **Muhim:** \\\`===\\\` (uch teng) ishlating, \\\`==\\\` (ikki teng) emas! Ikki teng turni tekshirmaydi.

---

## Mantiqiy operatorlar 🧠

| Operator | Nomi | Misol |
|----------|------|-------|
| && | VA (AND) | true && true → true |
| \\|\\| | YOKI (OR) | false \\|\\| true → true |
| ! | YO'Q (NOT) | !true → false |

---

## String birlashtirish ➕

\\\`+\\\` operator matnlarni ham birlashtiradi:

\\\`\\\`\\\`javascript
let ism = "Ali";
let salom = "Salom, " + ism + "!";
console.log(salom); // "Salom, Ali!"
\\\`\\\`\\\`

---

## Xulosa

Operatorlar — dasturlashning asosiy qurollari. Hisoblash, taqqoslash va mantiqiy tekshirish — barchasi operatorlar bilan bo'ladi!`,
      codeExamples: [
        {
          title: "Arifmetik va taqqoslash",
          code: `// Arifmetik
console.log(10 + 5);  // 15
console.log(10 - 5);  // 5
console.log(10 * 5);  // 50
console.log(10 / 5);  // 2
console.log(10 % 3);  // 1 (qoldiq)
console.log(2 ** 4);  // 16 (2 ning 4-darajasi)

// Taqqoslash
console.log(10 > 5);    // true
console.log(10 === 10); // true
console.log(10 !== 5);  // true
console.log("5" === 5); // false (tur farq)`
        },
        {
          title: "Mantiqiy operatorlar",
          code: `// AND (&&) — ikkalasi ham true bo'lsa
let yosh = 20;
let haydovchilik = true;
console.log(yosh >= 18 && haydovchilik); // true

// OR (||) — kamida bittasi true bo'lsa
let talaba = false;
let ishchi = true;
console.log(talaba || ishchi); // true

// NOT (!) — teskarisiga aylantiradi
let yomgir = false;
console.log(!yomgir); // true (yomgir yo'q = true)`
        }
      ],
      orderIndex: 5,
      isPublic: true,
      moduleId: mod1.id,
    },
  });

  await prisma.quiz.create({ data: { title: "Operatorlar — Viktorina", lessonId: L1_5.id, questions: { create: [
    { text: "10 % 3 ning natijasi nima?", orderIndex: 1, options: { create: [
      { text: "3", isCorrect: false }, { text: "1", isCorrect: true }, { text: "3.33", isCorrect: false }, { text: "0", isCorrect: false },
    ]}},
    { text: "=== va == ning farqi nima?", orderIndex: 2, options: { create: [
      { text: "Farqi yo'q", isCorrect: false }, { text: "=== turni ham tekshiradi", isCorrect: true }, { text: "== tezroq ishlaydi", isCorrect: false }, { text: "=== faqat sonlar uchun", isCorrect: false },
    ]}},
    { text: "true && false ning natijasi?", orderIndex: 3, options: { create: [
      { text: "true", isCorrect: false }, { text: "false", isCorrect: true }, { text: "undefined", isCorrect: false }, { text: "null", isCorrect: false },
    ]}},
    { text: "!true ning natijasi nima?", orderIndex: 4, options: { create: [
      { text: "true", isCorrect: false }, { text: "false", isCorrect: true }, { text: "null", isCorrect: false }, { text: "0", isCorrect: false },
    ]}},
    { text: "\"Salom\" + \" \" + \"dunyo\" natijasi?", orderIndex: 5, options: { create: [
      { text: "Salomdunyo", isCorrect: false }, { text: "Salom dunyo", isCorrect: true }, { text: "Xato beradi", isCorrect: false }, { text: "NaN", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Kalkulyator",
    description: `## Topshiriq\n\n\`kalkulyator\` funksiyasini yozing. U ikki son va operatsiya belgisini qabul qilib, natijani qaytarsin.\n\nQo'llab-quvvatlanadigan amallar: "+", "-", "*", "/"\n\n### Misollar:\n\`\`\`javascript\nkalkulyator(5, 3, "+")  // 8\nkalkulyator(10, 2, "*") // 20\nkalkulyator(9, 3, "/")  // 3\n\`\`\``,
    starterCode: "function kalkulyator(a, b, amal) {\n  // if yoki switch bilan amallarni tekshiring\n  \n}",
    hint: 'if (amal === "+") return a + b; if (amal === "-") return a - b; ...', lessonId: L1_5.id,
    testCases: { create: [
      { input: 'kalkulyator(5, 3, "+")', expectedOutput: "8", orderIndex: 1 },
      { input: 'kalkulyator(10, 2, "*")', expectedOutput: "20", orderIndex: 2 },
      { input: 'kalkulyator(9, 3, "/")', expectedOutput: "3", orderIndex: 3 },
    ]},
  }});

  // ─────────────────────────────────────────
  // DARS 1.6: Tur konvertatsiyasi (Type Conversion)
  // ─────────────────────────────────────────

  const L1_6 = await prisma.lesson.create({
    data: {
      slug: "type-conversion",
      title: "Tur konvertatsiyasi (Type Conversion)",
      content: `# Tur konvertatsiyasi (Type Conversion)

Tasavvur qiling: do'stingiz sizga "25" deb yozib yubordi (matn sifatida). Lekin siz hisoblab ishlatmoqchisiz. Demak, matnni songa **aylantirish** kerak. Bu jarayon — tur konvertatsiyasi.

---

## Songa aylantirish 🔢

\\\`\\\`\\\`javascript
let matn = "42";
let son = Number(matn);
console.log(son);        // 42
console.log(typeof son); // "number"
\\\`\\\`\\\`

Agar matn son bo'lmasa:
\\\`\\\`\\\`javascript
let noto = Number("salom");
console.log(noto); // NaN (Not a Number)
\\\`\\\`\\\`

---

## Matnga aylantirish 📝

\\\`\\\`\\\`javascript
let son = 100;
let matn = String(son);
console.log(matn);        // "100"
console.log(typeof matn); // "string"
\\\`\\\`\\\`

---

## Boolean ga aylantirish ✅

\\\`\\\`\\\`javascript
// "Falsy" qiymatlar — false ga aylanadi:
Boolean(0)         // false
Boolean("")        // false
Boolean(null)      // false
Boolean(undefined) // false
Boolean(NaN)       // false

// Qolgan hamma narsa — true:
Boolean(1)         // true
Boolean("salom")   // true
Boolean([])        // true
\\\`\\\`\\\`

---

## Avtomatik konvertatsiya (coercion) ⚠️

JavaScript ba'zan o'zi aylantiradi — bu kutilmagan natijalarga olib keladi:

\\\`\\\`\\\`javascript
console.log("5" + 3);   // "53" (matn birlashdi!)
console.log("5" - 3);   // 2 (songa aylandi!)
console.log("5" * 2);   // 10 (songa aylandi!)
\\\`\\\`\\\`

**Qoida:** \\\`+\\\` da matn ustunlik qiladi, boshqa operatorlarda son ustunlik qiladi.

---

## Xulosa

Turlar orasida o'tish — kuchli qurol. Lekin ehtiyot bo'ling: avtomatik konvertatsiya kutilmagan xatolarga olib kelishi mumkin. Doim aniq (explicit) konvertatsiya qiling!`,
      codeExamples: [
        {
          title: "Asosiy konvertatsiyalar",
          code: `// String -> Number
console.log(Number("123"));   // 123
console.log(Number("3.14"));  // 3.14
console.log(Number(""));      // 0
console.log(Number("salom")); // NaN

// Number -> String
console.log(String(42));      // "42"
console.log(String(3.14));    // "3.14"

// Boolean konvertatsiya
console.log(Boolean(1));      // true
console.log(Boolean(0));      // false
console.log(Boolean("hi"));   // true
console.log(Boolean(""));     // false`
        },
        {
          title: "Avtomatik konvertatsiya xavflari",
          code: `// + operatori bilan ehtiyot bo'ling!
console.log("10" + 5);   // "105" (matn!)
console.log("10" - 5);   // 5 (son!)
console.log("3" * "4");  // 12 (son!)

// To'g'ri usul — oldin aylantiring:
let kiritilgan = "25";
let son = Number(kiritilgan);
let natija = son + 5;
console.log(natija); // 30 (to'g'ri!)

// NaN ni tekshirish
console.log(isNaN(Number("abc"))); // true
console.log(isNaN(Number("123"))); // false`
        }
      ],
      orderIndex: 6,
      isPublic: true,
      moduleId: mod1.id,
    },
  });

  await prisma.quiz.create({ data: { title: "Tur konvertatsiyasi — Viktorina", lessonId: L1_6.id, questions: { create: [
    { text: "Number('hello') ning natijasi nima?", orderIndex: 1, options: { create: [
      { text: "0", isCorrect: false }, { text: "null", isCorrect: false }, { text: "NaN", isCorrect: true }, { text: "undefined", isCorrect: false },
    ]}},
    { text: "'5' + 3 ning natijasi nima?", orderIndex: 2, options: { create: [
      { text: "8", isCorrect: false }, { text: "\"53\"", isCorrect: true }, { text: "NaN", isCorrect: false }, { text: "Xato", isCorrect: false },
    ]}},
    { text: "Boolean(0) ning natijasi?", orderIndex: 3, options: { create: [
      { text: "true", isCorrect: false }, { text: "false", isCorrect: true }, { text: "0", isCorrect: false }, { text: "null", isCorrect: false },
    ]}},
    { text: "Boolean('salom') ning natijasi?", orderIndex: 4, options: { create: [
      { text: "true", isCorrect: true }, { text: "false", isCorrect: false }, { text: "\"salom\"", isCorrect: false }, { text: "NaN", isCorrect: false },
    ]}},
    { text: "'10' - 5 ning natijasi nima?", orderIndex: 5, options: { create: [
      { text: "\"105\"", isCorrect: false }, { text: "5", isCorrect: true }, { text: "NaN", isCorrect: false }, { text: "Xato", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Matnni songa aylantiring",
    description: `## Topshiriq\n\n\`songaAylan\` funksiyasini yozing. U matn qabul qilib, songa aylantirsin. Agar matn son bo'lmasa, 0 qaytarsin.\n\n### Misollar:\n\`\`\`javascript\nsongaAylan("42")     // 42\nsongaAylan("3.14")   // 3.14\nsongaAylan("salom")  // 0\n\`\`\``,
    starterCode: "function songaAylan(matn) {\n  // Number() va isNaN() dan foydalaning\n  \n}",
    hint: "let son = Number(matn); return isNaN(son) ? 0 : son;", lessonId: L1_6.id,
    testCases: { create: [
      { input: 'songaAylan("42")', expectedOutput: "42", orderIndex: 1 },
      { input: 'songaAylan("3.14")', expectedOutput: "3.14", orderIndex: 2 },
      { input: 'songaAylan("salom")', expectedOutput: "0", orderIndex: 3 },
    ]},
  }});

  // ==========================================
  // MODULE 2: Shartlar (Conditions)
  // ==========================================

  const mod2 = await prisma.module.create({
    data: {
      title: "Shartlar (Conditions)",
      description: "Dastur qanday qaror qabul qilishini o'rganamiz. if, else, switch — bularning barchasi sizning kodingizga 'fikrlash' qobiliyatini beradi.",
      orderIndex: 2,
    },
  });

  // ─────────────────────────────────────────
  // DARS 2.1: if operatori
  // ─────────────────────────────────────────

  const L2_1 = await prisma.lesson.create({
    data: {
      slug: "if-statement",
      title: "if operatori",
      content: `# if operatori

Tasavvur qiling: siz uydan chiqmoqchisiz. Derazadan qarasangiz — yomg'ir yog'yapti. Siz soyabon olasiz. Agar yomg'ir bo'lmasa — soyabon olmas edingiz. Bu — **shart** asosida qaror qabul qilish.

Dasturlashda ham xuddi shunday: \\\`if\\\` operatori shartni tekshiradi va agar shart to'g'ri bo'lsa, kodni ishlatadi.

---

## Sintaksis

\\\`\\\`\\\`javascript
if (shart) {
  // shart true bo'lsa, bu ishga tushadi
}
\\\`\\\`\\\`

---

## Oddiy misollar

\\\`\\\`\\\`javascript
let yosh = 20;

if (yosh >= 18) {
  console.log("Siz voyaga yetgansiz!");
}
\\\`\\\`\\\`

Agar \\\`yosh\\\` 18 dan katta yoki teng bo'lsa — xabar chiqadi. Aks holda — hech narsa bo'lmaydi.

---

## Shart nima bo'lishi mumkin?

Shart — natijasi \\\`true\\\` yoki \\\`false\\\` bo'lgan har qanday ifoda:

\\\`\\\`\\\`javascript
if (10 > 5) { }        // true — ishlaydi
if (3 === 3) { }       // true — ishlaydi
if ("" === "") { }     // true — ishlaydi
if (0) { }             // false — ishlamaydi
if ("salom") { }       // true — ishlamaydi (matn truthy)
\\\`\\\`\\\`

---

## Muhim qoidalar

1. Shart har doim qavsda yoziladi: \\\`if (shart)\\\`
2. Kod bloki figural qavslarda: \\\`{ ... }\\\`
3. Shart false bo'lsa — blok tashlab yuboriladi

---

## Xulosa

\\\`if\\\` — dasturga "agar ... bo'lsa, shuni qil" deyish usuli. Bu dasturlashning eng asosiy tushunchalaridan biri. Shartlar orqali dasturingiz aqlli qarorlar qabul qiladi!`,
      codeExamples: [
        {
          title: "if ning asosiy ishlatilishi",
          code: `// Yosh tekshirish
let yosh = 16;

if (yosh >= 18) {
  console.log("Haydovchilik guvohnomasi olishingiz mumkin");
}

if (yosh < 18) {
  console.log("Siz hali voyaga yetmagansiz");
}

// Son tekshirish
let ball = 85;
if (ball >= 70) {
  console.log("Imtihondan o'tdingiz! ✅");
}`
        },
        {
          title: "Turli shartlar",
          code: `// Taqqoslash
let harorat = 35;
if (harorat > 30) {
  console.log("Bugun issiq! ☀️");
}

// Mantiqiy operatorlar bilan
let yosh = 25;
let guvohnoma = true;
if (yosh >= 18 && guvohnoma) {
  console.log("Haydashingiz mumkin 🚗");
}

// String tekshirish
let parol = "secret123";
if (parol.length >= 8) {
  console.log("Parol uzunligi yetarli ✅");
}`
        }
      ],
      orderIndex: 1,
      isPublic: true,
      moduleId: mod2.id,
    },
  });

  await prisma.quiz.create({ data: { title: "if operatori — Viktorina", lessonId: L2_1.id, questions: { create: [
    { text: "if (false) { ... } ichidagi kod ishlaydi mi?", orderIndex: 1, options: { create: [
      { text: "Ha", isCorrect: false }, { text: "Yo'q", isCorrect: true }, { text: "Ba'zan", isCorrect: false }, { text: "Xato beradi", isCorrect: false },
    ]}},
    { text: "if shartida qavs kerakmi?", orderIndex: 2, options: { create: [
      { text: "Ha, har doim kerak", isCorrect: true }, { text: "Yo'q, ixtiyoriy", isCorrect: false }, { text: "Faqat uzun shartlarda", isCorrect: false }, { text: "Faqat sonlarda", isCorrect: false },
    ]}},
    { text: "if (0) — bu shart true yoki false?", orderIndex: 3, options: { create: [
      { text: "true", isCorrect: false }, { text: "false", isCorrect: true }, { text: "undefined", isCorrect: false }, { text: "Xato beradi", isCorrect: false },
    ]}},
    { text: "if (\"salom\") — bu shart true yoki false?", orderIndex: 4, options: { create: [
      { text: "true (matn truthy)", isCorrect: true }, { text: "false", isCorrect: false }, { text: "Xato", isCorrect: false }, { text: "null", isCorrect: false },
    ]}},
    { text: "let x = 10; if (x > 5) { x = 20; } — x nechchi?", orderIndex: 5, options: { create: [
      { text: "10", isCorrect: false }, { text: "20", isCorrect: true }, { text: "5", isCorrect: false }, { text: "15", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Yoshni tekshiring",
    description: `## Topshiriq\n\n\`yoshTekshir\` funksiyasini yozing. U yoshni qabul qilib, agar yosh 18 dan katta yoki teng bo'lsa "Kattalar" qaytarsin, aks holda "Bolalar" qaytarsin.\n\n### Misollar:\n\`\`\`javascript\nyoshTekshir(20)  // "Kattalar"\nyoshTekshir(15)  // "Bolalar"\nyoshTekshir(18)  // "Kattalar"\n\`\`\``,
    starterCode: "function yoshTekshir(yosh) {\n  // if dan foydalaning\n  \n}",
    hint: 'if (yosh >= 18) return "Kattalar"; return "Bolalar";', lessonId: L2_1.id,
    testCases: { create: [
      { input: "yoshTekshir(20)", expectedOutput: "Kattalar", orderIndex: 1 },
      { input: "yoshTekshir(15)", expectedOutput: "Bolalar", orderIndex: 2 },
      { input: "yoshTekshir(18)", expectedOutput: "Kattalar", orderIndex: 3 },
    ]},
  }});

  // ─────────────────────────────────────────
  // DARS 2.2: else operatori
  // ─────────────────────────────────────────

  const L2_2 = await prisma.lesson.create({
    data: {
      slug: "else-statement",
      title: "else operatori",
      content: `# else operatori

Hayotda biz shunchaki "agar yomg'ir bo'lsa, soyabon ol" demaymiz. Biz yana qo'shamiz: "**aks holda**, oynani och". Bu "aks holda" qismi — \\\`else\\\`.

---

## Sintaksis

\\\`\\\`\\\`javascript
if (shart) {
  // shart true bo'lsa
} else {
  // shart false bo'lsa
}
\\\`\\\`\\\`

---

## Misol

\\\`\\\`\\\`javascript
let harorat = 10;

if (harorat > 25) {
  console.log("Issiq — yengil kiyining ☀️");
} else {
  console.log("Sovuq — kurtka kiying 🧥");
}
// Natija: "Sovuq — kurtka kiying 🧥"
\\\`\\\`\\\`

---

## if...else qachon ishlatiladi?

Agar sizda faqat **ikki variant** bo'lsa:
- ✅ Yoki ✅ - imtihondan o'tdi/o'tmadi
- 🟢 Yoki 🔴 - online/offline
- 📥 Yoki 📤 - kirish/chiqish

---

## Muhim eslatma

\\\`else\\\` har doim \\\`if\\\` dan keyin keladi — yolg'iz turishi mumkin emas:

\\\`\\\`\\\`javascript
// ❌ XATO:
else {
  console.log("Bu ishlamaydi");
}

// ✅ TO'G'RI:
if (shart) {
  // ...
} else {
  // ...
}
\\\`\\\`\\\`

---

## Xulosa

\\\`else\\\` — bu "aks holda nima qilish" degan savolga javob. \\\`if\\\` bilan birga ishlatiladi va ikkita yo'ldan birini tanlashga yordam beradi.`,
      codeExamples: [
        {
          title: "if...else asosiy misol",
          code: `// Imtihon natijasi
let ball = 65;

if (ball >= 70) {
  console.log("Tabriklaymiz! O'tdingiz ✅");
} else {
  console.log("Afsuski, o'ta olmadingiz ❌");
}

// Juft yoki toq
let son = 7;
if (son % 2 === 0) {
  console.log(son + " — juft son");
} else {
  console.log(son + " — toq son");
}`
        },
        {
          title: "Amaliy misol",
          code: `// Login tekshirish
let kiritilganParol = "secret123";
let togriParol = "secret123";

if (kiritilganParol === togriParol) {
  console.log("Tizimga kirdingiz! 🎉");
} else {
  console.log("Parol noto'g'ri ❌");
}

// Balans tekshirish
let balans = 5000;
let narx = 8000;

if (balans >= narx) {
  console.log("Sotib olishingiz mumkin ✅");
} else {
  console.log("Mablag' yetarli emas 💰");
}`
        }
      ],
      orderIndex: 2,
      isPublic: true,
      moduleId: mod2.id,
    },
  });

  await prisma.quiz.create({ data: { title: "else operatori — Viktorina", lessonId: L2_2.id, questions: { create: [
    { text: "else operatori yolg'iz ishlatilishi mumkinmi?", orderIndex: 1, options: { create: [
      { text: "Ha", isCorrect: false }, { text: "Yo'q, faqat if dan keyin", isCorrect: true }, { text: "Ba'zan", isCorrect: false }, { text: "Faqat funksiyada", isCorrect: false },
    ]}},
    { text: "if (true) { A } else { B } — qaysi ishlaydi?", orderIndex: 2, options: { create: [
      { text: "A", isCorrect: true }, { text: "B", isCorrect: false }, { text: "Ikkalasi", isCorrect: false }, { text: "Hech biri", isCorrect: false },
    ]}},
    { text: "if (false) { A } else { B } — qaysi ishlaydi?", orderIndex: 3, options: { create: [
      { text: "A", isCorrect: false }, { text: "B", isCorrect: true }, { text: "Ikkalasi", isCorrect: false }, { text: "Hech biri", isCorrect: false },
    ]}},
    { text: "if...else nechta yo'ldan birini tanlaydi?", orderIndex: 4, options: { create: [
      { text: "1", isCorrect: false }, { text: "2", isCorrect: true }, { text: "3", isCorrect: false }, { text: "Cheksiz", isCorrect: false },
    ]}},
    { text: "let x = 5; if (x > 10) { x = 1; } else { x = 2; } — x?", orderIndex: 5, options: { create: [
      { text: "5", isCorrect: false }, { text: "1", isCorrect: false }, { text: "2", isCorrect: true }, { text: "10", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Juft yoki toq",
    description: `## Topshiriq\n\n\`juftToq\` funksiyasini yozing. U son qabul qilib, juft bo'lsa "Juft", toq bo'lsa "Toq" qaytarsin.\n\n**Maslahat:** Juft son — 2 ga bo'linganda qoldiq 0 bo'ladi (\`% 2 === 0\`)\n\n### Misollar:\n\`\`\`javascript\njuftToq(4)  // "Juft"\njuftToq(7)  // "Toq"\njuftToq(0)  // "Juft"\n\`\`\``,
    starterCode: "function juftToq(son) {\n  // % 2 operatoridan foydalaning\n  \n}",
    hint: 'if (son % 2 === 0) return "Juft"; else return "Toq";', lessonId: L2_2.id,
    testCases: { create: [
      { input: "juftToq(4)", expectedOutput: "Juft", orderIndex: 1 },
      { input: "juftToq(7)", expectedOutput: "Toq", orderIndex: 2 },
      { input: "juftToq(0)", expectedOutput: "Juft", orderIndex: 3 },
    ]},
  }});

  // ─────────────────────────────────────────
  // DARS 2.3: else if operatori
  // ─────────────────────────────────────────

  const L2_3 = await prisma.lesson.create({
    data: {
      slug: "else-if-statement",
      title: "else if operatori",
      content: `# else if operatori

Ovqat tatib ko'rishni tasavvur qiling: agar shirin bo'lsa — "desert", agar sho'r bo'lsa — "asosiy taom", agar nordon bo'lsa — "salat". Bu yerda **ikkitadan ko'p variant** bor. \\\`else if\\\` aynan shu uchun!

---

## Sintaksis

\\\`\\\`\\\`javascript
if (shart1) {
  // birinchi shart true
} else if (shart2) {
  // ikkinchi shart true
} else if (shart3) {
  // uchinchi shart true
} else {
  // hech biri true emas
}
\\\`\\\`\\\`

---

## Misol: Baho qo'yish

\\\`\\\`\\\`javascript
let ball = 75;

if (ball >= 90) {
  console.log("A'lo! 🌟");
} else if (ball >= 70) {
  console.log("Yaxshi! 👍");
} else if (ball >= 50) {
  console.log("Qoniqarli 📝");
} else {
  console.log("Qoniqarsiz ❌");
}
// Natija: "Yaxshi! 👍"
\\\`\\\`\\\`

---

## Qanday ishlaydi?

1. JavaScript birinchi \\\`if\\\` ni tekshiradi
2. Agar false bo'lsa — keyingi \\\`else if\\\` ga o'tadi
3. Birinchi true topilganda — shu blok ishlaydi
4. Qolganlari tashlab yuboriladi
5. Hech biri true bo'lmasa — \\\`else\\\` ishlaydi

---

## Muhim: Tartib muhim!

\\\`\\\`\\\`javascript
// ❌ Noto'g'ri tartib:
if (ball >= 50) { ... }      // 75 ham shu yerga tushadi!
else if (ball >= 70) { ... } // Bu hech qachon ishlamaydi

// ✅ To'g'ri tartib (kattadan kichikka):
if (ball >= 90) { ... }
else if (ball >= 70) { ... }
else if (ball >= 50) { ... }
\\\`\\\`\\\`

---

## Xulosa

\\\`else if\\\` — bir nechta variantdan birini tanlash uchun. Shartlarni to'g'ri tartibda yozing — kattadan kichikka yoki aniqdan umumiyga.`,
      codeExamples: [
        {
          title: "Baho tizimi",
          code: `// Talaba bahosini aniqlash
let ball = 82;
let baho;

if (ball >= 90) {
  baho = "A'lo (5)";
} else if (ball >= 75) {
  baho = "Yaxshi (4)";
} else if (ball >= 60) {
  baho = "Qoniqarli (3)";
} else {
  baho = "Qoniqarsiz (2)";
}

console.log("Ball:", ball);
console.log("Baho:", baho);
// Ball: 82, Baho: Yaxshi (4)`
        },
        {
          title: "Ob-havo tavsiyasi",
          code: `// Haroratga qarab maslahat
let harorat = 28;

if (harorat >= 35) {
  console.log("Juda issiq! Uyda qoling 🥵");
} else if (harorat >= 25) {
  console.log("Yoqimli iliq. Sayr qiling 😊");
} else if (harorat >= 10) {
  console.log("Salqin. Kurtka oling 🧥");
} else if (harorat >= 0) {
  console.log("Sovuq! Isitib kiyining ❄️");
} else {
  console.log("Muzlash xavfi! Uyda qoling 🥶");
}`
        }
      ],
      orderIndex: 3,
      isPublic: true,
      moduleId: mod2.id,
    },
  });

  await prisma.quiz.create({ data: { title: "else if operatori — Viktorina", lessonId: L2_3.id, questions: { create: [
    { text: "else if nechta bo'lishi mumkin?", orderIndex: 1, options: { create: [
      { text: "Faqat 1", isCorrect: false }, { text: "Faqat 3", isCorrect: false }, { text: "Cheklanmagan", isCorrect: true }, { text: "Faqat 5", isCorrect: false },
    ]}},
    { text: "if/else if da birinchi true topilsa nima bo'ladi?", orderIndex: 2, options: { create: [
      { text: "Barchasi tekshiriladi", isCorrect: false }, { text: "Shu blok ishlab, qolganlari tashlanadi", isCorrect: true }, { text: "Xato beradi", isCorrect: false }, { text: "Oxirigacha davom etadi", isCorrect: false },
    ]}},
    { text: "else bloki majburiymi?", orderIndex: 3, options: { create: [
      { text: "Ha", isCorrect: false }, { text: "Yo'q, ixtiyoriy", isCorrect: true }, { text: "Faqat else if bo'lsa", isCorrect: false }, { text: "Faqat funksiyada", isCorrect: false },
    ]}},
    { text: "Shartlar qaysi tartibda yozilishi kerak?", orderIndex: 4, options: { create: [
      { text: "Farqi yo'q", isCorrect: false }, { text: "Kichikdan kattaga", isCorrect: false }, { text: "Aniqdan umumiyga (kattadan kichikka)", isCorrect: true }, { text: "Alifbo tartibida", isCorrect: false },
    ]}},
    { text: "if (x>90) {A} else if (x>80) {B} else {C} — x=95 da?", orderIndex: 5, options: { create: [
      { text: "A", isCorrect: true }, { text: "B", isCorrect: false }, { text: "C", isCorrect: false }, { text: "A va B", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Baho qo'yish",
    description: `## Topshiriq\n\n\`bahoQoy\` funksiyasini yozing. U ballni qabul qilib, bahoni qaytarsin:\n- 90+ → "A'lo"\n- 75-89 → "Yaxshi"\n- 60-74 → "Qoniqarli"\n- 60 dan past → "Qoniqarsiz"\n\n### Misollar:\n\`\`\`javascript\nbahoQoy(95)  // "A'lo"\nbahoQoy(80)  // "Yaxshi"\nbahoQoy(45)  // "Qoniqarsiz"\n\`\`\``,
    starterCode: "function bahoQoy(ball) {\n  // else if dan foydalaning\n  \n}",
    hint: 'if (ball >= 90) return "A\'lo"; else if (ball >= 75) return "Yaxshi"; ...', lessonId: L2_3.id,
    testCases: { create: [
      { input: "bahoQoy(95)", expectedOutput: "A'lo", orderIndex: 1 },
      { input: "bahoQoy(80)", expectedOutput: "Yaxshi", orderIndex: 2 },
      { input: "bahoQoy(65)", expectedOutput: "Qoniqarli", orderIndex: 3 },
      { input: "bahoQoy(45)", expectedOutput: "Qoniqarsiz", orderIndex: 4 },
    ]},
  }});

  // ─────────────────────────────────────────
  // DARS 2.4: switch operatori
  // ─────────────────────────────────────────

  const L2_4 = await prisma.lesson.create({
    data: {
      slug: "switch-statement",
      title: "switch operatori",
      content: `# switch operatori

Tasavvur qiling: restoranda menyu tanlamoqdasiz. Ofitsiant so'raydi: "Nima ichmoqchisiz?" Siz "choy" desangiz — choy keltiradi, "kofe" desangiz — kofe, "suv" desangiz — suv. Bu — \\\`switch\\\` ning hayotdagi ko'rinishi!

---

## Sintaksis

\\\`\\\`\\\`javascript
switch (qiymat) {
  case variant1:
    // qiymat === variant1 bo'lsa
    break;
  case variant2:
    // qiymat === variant2 bo'lsa
    break;
  default:
    // hech biri mos kelmasa
}
\\\`\\\`\\\`

---

## Misol

\\\`\\\`\\\`javascript
let kun = "dushanba";

switch (kun) {
  case "dushanba":
    console.log("Hafta boshlandi! 💪");
    break;
  case "juma":
    console.log("Dam olish yaqin! 🎉");
    break;
  case "yakshanba":
    console.log("Dam olish kuni! 😴");
    break;
  default:
    console.log("Oddiy ish kuni 📝");
}
\\\`\\\`\\\`

---

## break — nima uchun kerak?

\\\`break\\\` olmasa, keyingi case lar ham ishlaydi (fall-through):

\\\`\\\`\\\`javascript
let son = 1;
switch (son) {
  case 1:
    console.log("Bir");    // ishlaydi
  case 2:
    console.log("Ikki");   // break yo'q — bu ham ishlaydi!
    break;
  case 3:
    console.log("Uch");
}
// Natija: "Bir" va "Ikki"
\\\`\\\`\\\`

---

## Qachon switch, qachon if/else?

- **switch** — bitta qiymatni bir nechta aniq variant bilan taqqoslash
- **if/else** — murakkab shartlar, oraliqlar, mantiqiy operatorlar

---

## Xulosa

\\\`switch\\\` — bir qiymatni ko'p variantlar bilan taqqoslash uchun qulay. \\\`break\\\` ni unutmang — aks holda kutilmagan natijalar bo'ladi!`,
      codeExamples: [
        {
          title: "Hafta kunlari",
          code: `// Kun raqamidan nom aniqlash
let kunRaqami = 3;
let kunNomi;

switch (kunRaqami) {
  case 1: kunNomi = "Dushanba"; break;
  case 2: kunNomi = "Seshanba"; break;
  case 3: kunNomi = "Chorshanba"; break;
  case 4: kunNomi = "Payshanba"; break;
  case 5: kunNomi = "Juma"; break;
  case 6: kunNomi = "Shanba"; break;
  case 7: kunNomi = "Yakshanba"; break;
  default: kunNomi = "Noto'g'ri raqam";
}

console.log(kunNomi); // "Chorshanba"`
        },
        {
          title: "Gruppalash (fall-through)",
          code: `// Ba'zan bir nechta case ga bir xil javob kerak
let oy = "yanvar";

switch (oy) {
  case "dekabr":
  case "yanvar":
  case "fevral":
    console.log("Qish ❄️");
    break;
  case "mart":
  case "aprel":
  case "may":
    console.log("Bahor 🌸");
    break;
  default:
    console.log("Yoz yoki kuz");
}
// "Qish ❄️"`
        }
      ],
      orderIndex: 4,
      isPublic: true,
      moduleId: mod2.id,
    },
  });

  await prisma.quiz.create({ data: { title: "switch operatori — Viktorina", lessonId: L2_4.id, questions: { create: [
    { text: "switch da break yozmasangiz nima bo'ladi?", orderIndex: 1, options: { create: [
      { text: "Xato beradi", isCorrect: false }, { text: "Keyingi case lar ham ishlaydi", isCorrect: true }, { text: "Hech narsa o'zgarmaydi", isCorrect: false }, { text: "Dastur to'xtaydi", isCorrect: false },
    ]}},
    { text: "default bloki nima uchun kerak?", orderIndex: 2, options: { create: [
      { text: "Hech qaysi case mos kelmasa ishlaydi", isCorrect: true }, { text: "Har doim ishlaydi", isCorrect: false }, { text: "Birinchi ishlaydi", isCorrect: false }, { text: "Xatolarni ushlash uchun", isCorrect: false },
    ]}},
    { text: "switch qaysi taqqoslash operatorini ishlatadi?", orderIndex: 3, options: { create: [
      { text: "==", isCorrect: false }, { text: "===", isCorrect: true }, { text: ">=", isCorrect: false }, { text: "!=", isCorrect: false },
    ]}},
    { text: "switch if/else dan qachon qulay?", orderIndex: 4, options: { create: [
      { text: "Har doim", isCorrect: false }, { text: "Aniq qiymatlarni taqqoslashda", isCorrect: true }, { text: "Oraliqlarni tekshirishda", isCorrect: false }, { text: "Boolean shartlarda", isCorrect: false },
    ]}},
    { text: "switch (x) { case 1: ... } — x=1 bo'lsa case ishlaydi mi?", orderIndex: 5, options: { create: [
      { text: "Ha", isCorrect: true }, { text: "Yo'q", isCorrect: false }, { text: "Faqat string bo'lsa", isCorrect: false }, { text: "Faqat number bo'lsa", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Kun nomini aniqlang",
    description: `## Topshiriq\n\n\`kunNomi\` funksiyasini yozing. U raqam (1-7) qabul qilib, kun nomini qaytarsin.\n\n1=Dushanba, 2=Seshanba, 3=Chorshanba, 4=Payshanba, 5=Juma, 6=Shanba, 7=Yakshanba\n\nNoto'g'ri raqam bo'lsa "Noto'g'ri" qaytarsin.\n\n### Misollar:\n\`\`\`javascript\nkunNomi(1)  // "Dushanba"\nkunNomi(5)  // "Juma"\nkunNomi(9)  // "Noto'g'ri"\n\`\`\``,
    starterCode: "function kunNomi(raqam) {\n  // switch dan foydalaning\n  \n}",
    hint: 'switch (raqam) { case 1: return "Dushanba"; case 2: return "Seshanba"; ... default: return "Noto\'g\'ri"; }', lessonId: L2_4.id,
    testCases: { create: [
      { input: "kunNomi(1)", expectedOutput: "Dushanba", orderIndex: 1 },
      { input: "kunNomi(5)", expectedOutput: "Juma", orderIndex: 2 },
      { input: "kunNomi(7)", expectedOutput: "Yakshanba", orderIndex: 3 },
      { input: "kunNomi(9)", expectedOutput: "Noto'g'ri", orderIndex: 4 },
    ]},
  }});

  // ─────────────────────────────────────────
  // DARS 2.5: Ternary operator
  // ─────────────────────────────────────────

  const L2_5 = await prisma.lesson.create({
    data: {
      slug: "ternary-operator",
      title: "Ternary operator",
      content: `# Ternary operator

Tasavvur qiling: do'stingiz so'raydi — "Bugun piyoda boramizmi yoki mashinadami?" Siz javob berasiz: "Agar yomg'ir bo'lsa — mashinada, aks holda — piyoda." Bitta gapdayoq qaror qabul qildingiz! Ternary operator ham xuddi shunday — qisqa va lo'nda.

---

## Sintaksis

\\\`\\\`\\\`javascript
shart ? ifTrue : ifFalse
\\\`\\\`\\\`

Bu qisqacha \\\`if...else\\\` degan gap!

---

## Misollar

\\\`\\\`\\\`javascript
let yosh = 20;
let status = yosh >= 18 ? "Kattalar" : "Bolalar";
console.log(status); // "Kattalar"
\\\`\\\`\\\`

Xuddi shu narsa if bilan:
\\\`\\\`\\\`javascript
let status;
if (yosh >= 18) {
  status = "Kattalar";
} else {
  status = "Bolalar";
}
\\\`\\\`\\\`

Ko'rdingizmi — ternary qanchalik qisqa!

---

## Qachon ishlatish kerak?

✅ **Ishlating:**
- Qisqa, oddiy shartlarda
- O'zgaruvchiga qiymat berishda
- return da

❌ **Ishlatmang:**
- Murakkab mantiqda
- Ko'p qatorli kodda
- Ichma-ich (nested) holatlarda — o'qish qiyinlashadi

---

## Amaliy misollar

\\\`\\\`\\\`javascript
// Salomlashish
let soat = 14;
let salom = soat < 12 ? "Xayrli tong!" : "Xayrli kun!";

// Narx
let talaba = true;
let narx = talaba ? 5000 : 10000;

// Xabar
let xabarlar = 3;
let badge = xabarlar > 0 ? xabarlar + " ta yangi" : "Yangilik yo'q";
\\\`\\\`\\\`

---

## Xulosa

Ternary operator — \\\`if...else\\\` ning qisqa varianti. Oddiy shartlar uchun juda qulay. Lekin murakkab holatlarda oddiy \\\`if...else\\\` ishlatish yaxshiroq — chunki kodni o'qish muhimroq!`,
      codeExamples: [
        {
          title: "Ternary asosiy misollar",
          code: `// Oddiy shart
let harorat = 30;
let holat = harorat > 25 ? "Issiq ☀️" : "Salqin 🌤️";
console.log(holat); // "Issiq ☀️"

// Sonni tekshirish
let son = -5;
let tur = son >= 0 ? "Musbat" : "Manfiy";
console.log(tur); // "Manfiy"

// Funksiyada
function maksimum(a, b) {
  return a > b ? a : b;
}
console.log(maksimum(10, 20)); // 20
console.log(maksimum(7, 3));   // 7`
        },
        {
          title: "Amaliy ishlatish",
          code: `// Do'kon chegirmasi
let yosh = 65;
let chegirma = yosh >= 60 ? 20 : 0;
console.log("Chegirma:", chegirma + "%");

// Xush kelibsiz xabari
let ism = "Ali";
let vaqt = 9;
let xabar = vaqt < 12
  ? "Xayrli tong, " + ism + "!"
  : "Xayrli kun, " + ism + "!";
console.log(xabar);

// Admin tekshirish
let role = "admin";
let ruxsat = role === "admin" ? "To'liq" : "Cheklangan";
console.log("Ruxsat:", ruxsat);`
        }
      ],
      orderIndex: 5,
      isPublic: true,
      moduleId: mod2.id,
    },
  });

  await prisma.quiz.create({ data: { title: "Ternary operator — Viktorina", lessonId: L2_5.id, questions: { create: [
    { text: "Ternary operator nechta qismdan iborat?", orderIndex: 1, options: { create: [
      { text: "2", isCorrect: false }, { text: "3", isCorrect: true }, { text: "4", isCorrect: false }, { text: "1", isCorrect: false },
    ]}},
    { text: "true ? 'A' : 'B' — natija nima?", orderIndex: 2, options: { create: [
      { text: "A", isCorrect: true }, { text: "B", isCorrect: false }, { text: "true", isCorrect: false }, { text: "Xato", isCorrect: false },
    ]}},
    { text: "Ternary qaysi operatorning qisqa versiyasi?", orderIndex: 3, options: { create: [
      { text: "for", isCorrect: false }, { text: "while", isCorrect: false }, { text: "if...else", isCorrect: true }, { text: "switch", isCorrect: false },
    ]}},
    { text: "Qachon ternary ishlatmaslik kerak?", orderIndex: 4, options: { create: [
      { text: "Qisqa shartlarda", isCorrect: false }, { text: "Murakkab, ko'p qatorli mantiqda", isCorrect: true }, { text: "O'zgaruvchiga qiymat berishda", isCorrect: false }, { text: "return da", isCorrect: false },
    ]}},
    { text: "5 > 3 ? 'ha' : 'yoq' — natija?", orderIndex: 5, options: { create: [
      { text: "ha", isCorrect: true }, { text: "yoq", isCorrect: false }, { text: "true", isCorrect: false }, { text: "5", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Maksimum topish",
    description: `## Topshiriq\n\n\`maks\` funksiyasini yozing. U ikki son qabul qilib, kattasini qaytarsin. Ternary operator ishlatib yozing!\n\n### Misollar:\n\`\`\`javascript\nmaks(10, 20)  // 20\nmaks(7, 3)    // 7\nmaks(5, 5)    // 5\n\`\`\``,
    starterCode: "function maks(a, b) {\n  // ternary operator: shart ? ifTrue : ifFalse\n  \n}",
    hint: "return a > b ? a : b;", lessonId: L2_5.id,
    testCases: { create: [
      { input: "maks(10, 20)", expectedOutput: "20", orderIndex: 1 },
      { input: "maks(7, 3)", expectedOutput: "7", orderIndex: 2 },
      { input: "maks(5, 5)", expectedOutput: "5", orderIndex: 3 },
    ]},
  }});

  console.log("✅ Module 1 — 6 ta dars yaratildi");
  console.log("✅ Module 2 — 5 ta dars yaratildi");
  console.log("");
  console.log("🎉 Seed tugallandi!");
  console.log("   - 2 Modul");
  console.log("   - 11 Dars (sifatli, tushunarli kontent)");
  console.log("   - 11 Viktorina (55 savol)");
  console.log("   - 11 Mashq");
}

main()
  .then(async () => { await prisma.$disconnect(); })
  .catch(async (e) => { console.error("❌ Seed xato:", e); await prisma.$disconnect(); process.exit(1); });
