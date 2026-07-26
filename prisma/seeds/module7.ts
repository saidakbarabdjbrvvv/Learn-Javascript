import { PrismaClient } from "@prisma/client";

export async function seedModule7(prisma: PrismaClient) {
  const mod = await prisma.module.create({
    data: {
      title: "ES6+ Yangiliklar",
      description: "Zamonaviy JavaScript — yangi sintaksis va imkoniyatlar.",
      orderIndex: 7,
    },
  });

  // ── DARS 7.1: Template Literals va yangi sintaksis ──
  const L1 = await prisma.lesson.create({
    data: {
      slug: "template-literals",
      title: "Template Literals va yangi sintaksis",
      content: `# Template Literals va yangi sintaksis

Tasavvur qiling: xat yozmoqchisiz. Eskicha — har bir joyga qo'lda ism yozasiz. Template literal — shablon tayyorlab, faqat ismni kiritasiz. ✉️

---

## Template Literals (Backtick stringlar)

\`\`\`javascript
let ism = "Ali";
let yosh = 25;

// Eskicha
let matn = "Salom, " + ism + "! Siz " + yosh + " yoshdasiz.";

// Template literal bilan
let matn2 = \\\`Salom, \\\${ism}! Siz \\\${yosh} yoshdasiz.\\\`;
\`\`\`

---

## Ko'p qatorli stringlar

\`\`\`javascript
let xat = \\\`
  Hurmatli mijoz,
  Sizning buyurtmangiz tayyor.
  Rahmat!
\\\`;
\`\`\`

---

## Ifodalar \\\${} ichida

\`\`\`javascript
console.log(\\\`2 + 3 = \\\${2 + 3}\\\`);        // 2 + 3 = 5
console.log(\\\`Katta: \\\${10 > 5 ? "Ha" : "Yo'q"}\\\`); // Katta: Ha
\`\`\`

---

## Optional Chaining (?.)

\`\`\`javascript
let user = { address: { city: "Toshkent" } };
console.log(user?.address?.city);   // "Toshkent"
console.log(user?.phone?.number);   // undefined (xato bermaydi!)
\`\`\`

---

## Nullish Coalescing (??)

\`\`\`javascript
let ism = null;
console.log(ism ?? "Mehmon");  // "Mehmon"

let yosh = 0;
console.log(yosh ?? 18);      // 0 (|| bilan 18 bo'lardi!)
\`\`\`

---

## Xulosa

- Template literals — \\\`\\\${}\\\` bilan string yaratish
- ?. — xavfsiz murojaat (undefined bo'lsa xato bermaydi)
- ?? — null/undefined bo'lsa default qiymat`,
      codeExamples: [
        {
          title: "Template literals va expressions",
          code: `// Oddiy interpolatsiya
let mahsulot = "Telefon";
let narx = 5000000;
console.log(\`\${mahsulot} narxi: \${narx} so'm\`);
// "Telefon narxi: 5000000 so'm"

// Hisob-kitob
let miqdor = 3;
console.log(\`Jami: \${narx * miqdor} so'm\`);
// "Jami: 15000000 so'm"

// Ko'p qatorli
let card = \`
  Ism: Ali
  Yosh: 25
  Kasb: Dasturchi
\`;
console.log(card);`
        },
        {
          title: "Optional chaining va Nullish coalescing",
          code: `// Optional chaining
let foydalanuvchi = {
  ism: "Ali",
  manzil: { shahar: "Toshkent" }
};
console.log(foydalanuvchi?.manzil?.shahar); // "Toshkent"
console.log(foydalanuvchi?.telefon?.raqam); // undefined

// Nullish coalescing
let config = {
  rang: null,
  hajm: 0,
  til: undefined
};
console.log(config.rang ?? "ko'k");  // "ko'k"
console.log(config.hajm ?? 14);      // 0 (0 null emas!)
console.log(config.til ?? "uz");     // "uz"`
        }
      ],
      orderIndex: 1,
      isPublic: true,
      moduleId: mod.id,
    },
  });

  await prisma.quiz.create({ data: { title: "Template Literals — Viktorina", lessonId: L1.id, questions: { create: [
    { text: "Template literal qaysi belgi bilan yoziladi?", orderIndex: 1, options: { create: [
      { text: "Backtick (`)", isCorrect: true },
      { text: "Qo'shtirnoq (\")", isCorrect: false },
      { text: "Birtirnoq (')", isCorrect: false },
      { text: "Qavslar ()", isCorrect: false },
    ]}},
    { text: "`${2+3}` natijasi nima?", orderIndex: 2, options: { create: [
      { text: "5", isCorrect: true },
      { text: "${2+3}", isCorrect: false },
      { text: "23", isCorrect: false },
      { text: "Xato", isCorrect: false },
    ]}},
    { text: "user?.name nima qiladi?", orderIndex: 3, options: { create: [
      { text: "user mavjud bo'lsa name ni oladi, aks holda undefined", isCorrect: true },
      { text: "Har doim xato beradi", isCorrect: false },
      { text: "user ni o'chiradi", isCorrect: false },
      { text: "Yangi xossa qo'shadi", isCorrect: false },
    ]}},
    { text: "null ?? 'salom' natijasi?", orderIndex: 4, options: { create: [
      { text: "salom", isCorrect: true },
      { text: "null", isCorrect: false },
      { text: "undefined", isCorrect: false },
      { text: "Xato", isCorrect: false },
    ]}},
    { text: "0 ?? 10 natijasi? (|| bilan farqi)", orderIndex: 5, options: { create: [
      { text: "0 (?? faqat null/undefined tekshiradi)", isCorrect: true },
      { text: "10", isCorrect: false },
      { text: "null", isCorrect: false },
      { text: "Xato", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Shablonli xabar",
    description: "## Topshiriq\n\n`xabar` funksiyasini yozing. U obyekt qabul qilsin ({ism, mahsulot, narx}) va template literal bilan xabar qaytarsin.\n\nFormat: \"Hurmatli {ism}, sizning {mahsulot} buyurtmangiz {narx} so'm.\"\n\n### Misollar:\n```javascript\nxabar({ism: \"Ali\", mahsulot: \"Telefon\", narx: 5000000})\n// \"Hurmatli Ali, sizning Telefon buyurtmangiz 5000000 so'm.\"\nxabar({ism: \"Vali\", mahsulot: \"Noutbuk\", narx: 8000000})\n// \"Hurmatli Vali, sizning Noutbuk buyurtmangiz 8000000 so'm.\"\nxabar({ism: \"Gani\", mahsulot: \"Planshet\", narx: 3000000})\n// \"Hurmatli Gani, sizning Planshet buyurtmangiz 3000000 so'm.\"\n```",
    starterCode: "function xabar({ ism, mahsulot, narx }) {\n  // Template literal ishlatib xabar qaytaring\n  \n}",
    hint: "return `Hurmatli ${ism}, sizning ${mahsulot} buyurtmangiz ${narx} so'm.`;",
    lessonId: L1.id,
    testCases: { create: [
      { input: "xabar({ism: \"Ali\", mahsulot: \"Telefon\", narx: 5000000})", expectedOutput: "Hurmatli Ali, sizning Telefon buyurtmangiz 5000000 so'm.", orderIndex: 1 },
      { input: "xabar({ism: \"Vali\", mahsulot: \"Noutbuk\", narx: 8000000})", expectedOutput: "Hurmatli Vali, sizning Noutbuk buyurtmangiz 8000000 so'm.", orderIndex: 2 },
      { input: "xabar({ism: \"Gani\", mahsulot: \"Planshet\", narx: 3000000})", expectedOutput: "Hurmatli Gani, sizning Planshet buyurtmangiz 3000000 so'm.", orderIndex: 3 },
    ]},
  }});

  // ── DARS 7.2: Modullar (Import/Export) ──
  const L2 = await prisma.lesson.create({
    data: {
      slug: "modules-import-export",
      title: "Modullar (Import/Export)",
      content: `# Modullar (Import/Export)

Tasavvur qiling: qurilish bloklari (LEGO). Har bir blok alohida yaratilgan, lekin kerak bo'lganda ularni birlashtirib uy qurasiz. 🧱

Modullar — kodni alohida fayllarga bo'lish va kerak joyda ishlatish.

---

## Export — tashqariga chiqarish

\`\`\`javascript
// math.js
export function qoshish(a, b) {
  return a + b;
}

export const PI = 3.14159;
\`\`\`

---

## Import — ichkariga olish

\`\`\`javascript
// app.js
import { qoshish, PI } from './math.js';

console.log(qoshish(2, 3)); // 5
console.log(PI);            // 3.14159
\`\`\`

---

## Default Export

\`\`\`javascript
// greeting.js
export default function salom(ism) {
  return "Salom, " + ism;
}

// app.js
import salom from './greeting.js'; // {} kerak emas
\`\`\`

---

## Named vs Default

| | Named Export | Default Export |
|---|---|---|
| Bir faylda | Ko'p bo'lishi mumkin | Faqat 1 ta |
| Import | { nomi } bilan | Xohlagan nom bilan |
| Export | export const/function | export default |

---

## Xulosa

- export — boshqa fayllar ishlatishi uchun chiqarish
- import — boshqa fayldan olish
- default — har faylda 1 ta asosiy export`,
      codeExamples: [
        {
          title: "Named export va import",
          code: `// utils.js fayli
export function capitalize(str) {
  return str[0].toUpperCase() + str.slice(1);
}

export function reverse(str) {
  return str.split("").reverse().join("");
}

export const VERSION = "1.0.0";

// app.js fayli
// import { capitalize, reverse, VERSION } from './utils.js';
// console.log(capitalize("salom"));  // "Salom"
// console.log(reverse("salom"));     // "molas"
// console.log(VERSION);              // "1.0.0"

// Namuna (import ishlamaydi bu yerda)
console.log("Named export: bir faylda bir nechta");`
        },
        {
          title: "Default export va aralash",
          code: `// User.js fayli
// export default class User {
//   constructor(ism) { this.ism = ism; }
//   salom() { return "Salom, " + this.ism; }
// }
// export const ADMIN_ROLE = "admin";

// app.js
// import User, { ADMIN_ROLE } from './User.js';
// let ali = new User("Ali");
// console.log(ali.salom());  // "Salom, Ali"
// console.log(ADMIN_ROLE);   // "admin"

// Namuna
console.log("Default + Named: birgalikda import");
console.log("Default — {} siz, Named — {} bilan");`
        }
      ],
      orderIndex: 2,
      isPublic: true,
      moduleId: mod.id,
    },
  });

  await prisma.quiz.create({ data: { title: "Modullar — Viktorina", lessonId: L2.id, questions: { create: [
    { text: "export nima qiladi?", orderIndex: 1, options: { create: [
      { text: "Kodni boshqa fayllar ishlatishi uchun chiqaradi", isCorrect: true },
      { text: "Kodni o'chiradi", isCorrect: false },
      { text: "Faylni yaratadi", isCorrect: false },
      { text: "Konsolga chiqaradi", isCorrect: false },
    ]}},
    { text: "import { x } from './file.js' — {} nima uchun?", orderIndex: 2, options: { create: [
      { text: "Named export olish uchun", isCorrect: true },
      { text: "Default export olish uchun", isCorrect: false },
      { text: "Obyekt yaratish uchun", isCorrect: false },
      { text: "Destrukturizatsiya uchun", isCorrect: false },
    ]}},
    { text: "Bir faylda nechta default export bo'lishi mumkin?", orderIndex: 3, options: { create: [
      { text: "Faqat 1 ta", isCorrect: true },
      { text: "Cheksiz", isCorrect: false },
      { text: "5 ta", isCorrect: false },
      { text: "0 ta", isCorrect: false },
    ]}},
    { text: "Default export qanday import qilinadi?", orderIndex: 4, options: { create: [
      { text: "import nomi from './file.js' ({} siz)", isCorrect: true },
      { text: "import { nomi } from './file.js'", isCorrect: false },
      { text: "import default from './file.js'", isCorrect: false },
      { text: "require('./file.js')", isCorrect: false },
    ]}},
    { text: "Modullarning asosiy foydasi nima?", orderIndex: 5, options: { create: [
      { text: "Kodni tartibli, qayta ishlatiladigan qismlarga bo'lish", isCorrect: true },
      { text: "Dastur tezroq ishlaydi", isCorrect: false },
      { text: "Xotira kam ishlatiladi", isCorrect: false },
      { text: "Xatolar kamayadii", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Modul tuzilmasi",
    description: "## Topshiriq\n\n`calculator` obyektini yarating. U 4 ta metod saqlsin: `add`, `subtract`, `multiply`, `divide`. Har biri ikki son qabul qilib natija qaytarsin. divide da 0 ga bo'lishda \"Xato: 0 ga bo'lish mumkin emas\" qaytarsin.\n\n### Misollar:\n```javascript\ncalculator.add(5, 3)       // 8\ncalculator.subtract(10, 4) // 6\ncalculator.divide(10, 0)   // \"Xato: 0 ga bo'lish mumkin emas\"\n```",
    starterCode: "const calculator = {\n  add(a, b) {\n    // ...\n  },\n  subtract(a, b) {\n    // ...\n  },\n  multiply(a, b) {\n    // ...\n  },\n  divide(a, b) {\n    // ...\n  }\n};",
    hint: "add: return a+b; subtract: return a-b; multiply: return a*b; divide: if(b===0) return \"Xato...\"; return a/b;",
    lessonId: L2.id,
    testCases: { create: [
      { input: "calculator.add(5, 3)", expectedOutput: "8", orderIndex: 1 },
      { input: "calculator.subtract(10, 4)", expectedOutput: "6", orderIndex: 2 },
      { input: "calculator.divide(10, 0)", expectedOutput: "Xato: 0 ga bo'lish mumkin emas", orderIndex: 3 },
    ]},
  }});

  console.log("  ✅ Module 7: ES6+ Yangiliklar — 2 dars");
}
