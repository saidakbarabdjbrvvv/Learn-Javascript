import { PrismaClient } from "@prisma/client";

export async function seedModule3(prisma: PrismaClient) {
  const mod = await prisma.module.create({
    data: {
      title: "Sikllar (Loops)",
      description: "Takroriy ishlarni avtomatlashtirish — for, while, do...while sikllarini o'rganamiz.",
      orderIndex: 3,
    },
  });

  // ── DARS 3.1: for sikli ──
  const L1 = await prisma.lesson.create({
    data: {
      slug: "for-loop",
      title: "for sikli",
      content: `# for sikli

Tasavvur qiling: sizga 100 ta konvertga manzil yozish kerak. Har birini qo'lda yozasizmi? Yo'q! Siz printer sozlab, "100 marta takrorla" deb aytasiz.

Dasturlashda ham xuddi shunday — \`for\` sikli bir narsani kerakli marta takrorlaydi.

---

## Sintaksis

\`\`\`javascript
for (boshlanish; shart; qadam) {
  // har safar takrorlanadigan kod
}
\`\`\`

- **boshlanish** — hisoblagichni yaratish: \`let i = 0\`
- **shart** — qachon to'xtash: \`i < 10\`
- **qadam** — har safar nima o'zgaradi: \`i++\`

---

## Oddiy misol

\`\`\`javascript
for (let i = 1; i <= 5; i++) {
  console.log("Qadam:", i);
}
// Qadam: 1
// Qadam: 2
// Qadam: 3
// Qadam: 4
// Qadam: 5
\`\`\`

---

## Qanday ishlaydi? (qadam-baqadam)

1. \`let i = 1\` — hisoblagich yaratiladi
2. \`i <= 5\` tekshiriladi — true bo'lsa davom
3. Blok ichidagi kod ishlaydi
4. \`i++\` — hisoblagich oshadi
5. 2-qadamga qaytadi (shart false bo'lguncha)

---

## Xulosa

\`for\` sikli — ma'lum marta takrorlash kerak bo'lganda eng qulay vosita. U 3 qismdan iborat: boshlanish, shart va qadam.`,
      codeExamples: [
        {
          title: "Oddiy for sikli",
          code: `// 1 dan 5 gacha sanash
for (let i = 1; i <= 5; i++) {
  console.log(i);
}

// Juft sonlar (0 dan 10 gacha)
for (let i = 0; i <= 10; i += 2) {
  console.log(i); // 0, 2, 4, 6, 8, 10
}

// Teskari sanash
for (let i = 5; i >= 1; i--) {
  console.log(i); // 5, 4, 3, 2, 1
}`
        },
        {
          title: "Amaliy misollar",
          code: `// Yig'indi hisoblash (1+2+3+...+10)
let yigindi = 0;
for (let i = 1; i <= 10; i++) {
  yigindi += i;
}
console.log("Yig'indi:", yigindi); // 55

// Ko'paytirish jadvali (5 lik)
for (let i = 1; i <= 5; i++) {
  console.log("5 x " + i + " = " + (5 * i));
}`
        }
      ],
      orderIndex: 1,
      isPublic: true,
      moduleId: mod.id,
    },
  });

  await prisma.quiz.create({ data: { title: "for sikli — Viktorina", lessonId: L1.id, questions: { create: [
    { text: "for siklining 3 ta qismi nima?", orderIndex: 1, options: { create: [
      { text: "boshlanish, shart, qadam", isCorrect: true },
      { text: "if, else, return", isCorrect: false },
      { text: "start, end, step", isCorrect: false },
      { text: "let, const, var", isCorrect: false },
    ]}},
    { text: "for (let i=0; i<3; i++) — necha marta ishlaydi?", orderIndex: 2, options: { create: [
      { text: "2", isCorrect: false },
      { text: "3", isCorrect: true },
      { text: "4", isCorrect: false },
      { text: "Cheksiz", isCorrect: false },
    ]}},
    { text: "i++ nima degani?", orderIndex: 3, options: { create: [
      { text: "i ni 2 ga oshirish", isCorrect: false },
      { text: "i ni 1 ga oshirish", isCorrect: true },
      { text: "i ni 1 ga kamaytirish", isCorrect: false },
      { text: "i ni ko'paytirish", isCorrect: false },
    ]}},
    { text: "for (let i=10; i>=1; i--) — bu nima qiladi?", orderIndex: 4, options: { create: [
      { text: "1 dan 10 gacha sanaydi", isCorrect: false },
      { text: "10 dan 1 gacha teskari sanaydi", isCorrect: true },
      { text: "10 ni chop etadi", isCorrect: false },
      { text: "Xato beradi", isCorrect: false },
    ]}},
    { text: "Shart false bo'lganda nima bo'ladi?", orderIndex: 5, options: { create: [
      { text: "Sikl to'xtaydi", isCorrect: true },
      { text: "Xato chiqadi", isCorrect: false },
      { text: "Qaytadan boshlanadi", isCorrect: false },
      { text: "Cheksiz ishlaydi", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Yig'indi hisoblash",
    description: "## Topshiriq\n\n`yigindi` funksiyasini yozing. U `n` sonini qabul qilib, 1 dan n gacha sonlar yig'indisini qaytarsin.\n\n### Misollar:\n```javascript\nyigindi(5)   // 15 (1+2+3+4+5)\nyigindi(10)  // 55\nyigindi(1)   // 1\n```",
    starterCode: "function yigindi(n) {\n  // for sikli bilan hisoblang\n  \n}",
    hint: "let sum = 0; for (let i = 1; i <= n; i++) { sum += i; } return sum;",
    lessonId: L1.id,
    testCases: { create: [
      { input: "yigindi(5)", expectedOutput: "15", orderIndex: 1 },
      { input: "yigindi(10)", expectedOutput: "55", orderIndex: 2 },
      { input: "yigindi(1)", expectedOutput: "1", orderIndex: 3 },
    ]},
  }});

  // ── DARS 3.2: while sikli ──
  const L2 = await prisma.lesson.create({
    data: {
      slug: "while-loop",
      title: "while va do...while",
      content: `# while va do...while

\`for\` — marta soni ma'lum bo'lganda ishlatiladi. Lekin ba'zan bilmaymiz necha marta takrorlash kerakligini. Masalan: "Foydalanuvchi to'g'ri javob berguncha so'ra". Bu uchun \`while\` bor!

---

## while sikli

\`\`\`javascript
while (shart) {
  // shart true ekan — takrorlanadi
}
\`\`\`

Shart **oldin** tekshiriladi. Agar boshidanoq false bo'lsa — blok hech qachon ishlamaydi.

---

## do...while sikli

\`\`\`javascript
do {
  // kamida 1 marta ishlaydi
} while (shart);
\`\`\`

Farqi: blok **avval** ishlaydi, **keyin** shart tekshiriladi. Demak kamida 1 marta bajariladi.

---

## ⚠️ Cheksiz sikl xavfi!

\`\`\`javascript
// ❌ XAVFLI — hech qachon to'xtamaydi!
while (true) {
  console.log("Cheksiz...");
}
\`\`\`

Har doim shart **o'zgarishiga** ishonch hosil qiling!

---

## Xulosa

- \`while\` — shart oldin tekshiriladi, nol marta ishlashi mumkin
- \`do...while\` — kamida 1 marta ishlaydi, keyin shart tekshiriladi`,
      codeExamples: [
        {
          title: "while misollari",
          code: `// 1 dan 5 gacha
let i = 1;
while (i <= 5) {
  console.log(i);
  i++;
}

// Sonni 2 ga bo'lib borish
let son = 64;
let qadam = 0;
while (son > 1) {
  son = son / 2;
  qadam++;
}
console.log("Qadamlar:", qadam); // 6`
        },
        {
          title: "do...while misoli",
          code: `// Kamida 1 marta ishlaydi
let son = 0;
do {
  console.log("Son:", son);
  son++;
} while (son < 3);
// Son: 0, Son: 1, Son: 2

// Shart boshidanoq false bo'lsa ham 1 marta ishlaydi
let x = 100;
do {
  console.log("Bu 1 marta chiqadi:", x);
} while (x < 5);`
        }
      ],
      orderIndex: 2,
      isPublic: true,
      moduleId: mod.id,
    },
  });

  await prisma.quiz.create({ data: { title: "while va do...while — Viktorina", lessonId: L2.id, questions: { create: [
    { text: "while va for ning asosiy farqi?", orderIndex: 1, options: { create: [
      { text: "while sekinroq ishlaydi", isCorrect: false },
      { text: "while — takror soni noma'lum bo'lganda qulay", isCorrect: true },
      { text: "Farqi yo'q", isCorrect: false },
      { text: "while faqat string uchun", isCorrect: false },
    ]}},
    { text: "do...while ning o'ziga xosligi nima?", orderIndex: 2, options: { create: [
      { text: "Kamida 1 marta ishlaydi", isCorrect: true },
      { text: "Hech qachon ishlamaydi", isCorrect: false },
      { text: "Faqat raqamlar uchun", isCorrect: false },
      { text: "Tezroq ishlaydi", isCorrect: false },
    ]}},
    { text: "while (false) { ... } — blok ishlaydi mi?", orderIndex: 3, options: { create: [
      { text: "Ha", isCorrect: false },
      { text: "Yo'q", isCorrect: true },
      { text: "1 marta", isCorrect: false },
      { text: "Xato beradi", isCorrect: false },
    ]}},
    { text: "Cheksiz sikl qachon hosil bo'ladi?", orderIndex: 4, options: { create: [
      { text: "Shart hech qachon false bo'lmasa", isCorrect: true },
      { text: "Blokda kod bo'lmasa", isCorrect: false },
      { text: "let ishlatilmasa", isCorrect: false },
      { text: "break yozilsa", isCorrect: false },
    ]}},
    { text: "let i=1; while(i<=3){console.log(i); i++;} — necha marta?", orderIndex: 5, options: { create: [
      { text: "2", isCorrect: false },
      { text: "3", isCorrect: true },
      { text: "4", isCorrect: false },
      { text: "Cheksiz", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Raqamlar yig'indisi",
    description: "## Topshiriq\n\n`raqamYigindi` funksiyasini yozing. U son qabul qilib, shu sonning raqamlari yig'indisini qaytarsin.\n\n**Maslahat:** while sikli bilan sonni 10 ga bo'lib raqamlarni ajrating.\n\n### Misollar:\n```javascript\nraqamYigindi(123)  // 6 (1+2+3)\nraqamYigindi(99)   // 18 (9+9)\nraqamYigindi(5)    // 5\n```",
    starterCode: "function raqamYigindi(son) {\n  // while sikli bilan har bir raqamni ajrating\n  \n}",
    hint: "let yigindi = 0; while (son > 0) { yigindi += son % 10; son = Math.floor(son / 10); } return yigindi;",
    lessonId: L2.id,
    testCases: { create: [
      { input: "raqamYigindi(123)", expectedOutput: "6", orderIndex: 1 },
      { input: "raqamYigindi(99)", expectedOutput: "18", orderIndex: 2 },
      { input: "raqamYigindi(5)", expectedOutput: "5", orderIndex: 3 },
    ]},
  }});

  // ── DARS 3.3: break va continue ──
  const L3 = await prisma.lesson.create({
    data: {
      slug: "break-continue",
      title: "break va continue",
      content: `# break va continue

Sikllar ichida ba'zan "to'xta!" yoki "buni tashla, keyingisiga o't" deyish kerak. \`break\` — to'xtatadi, \`continue\` — o'tkazib yuboradi.

---

## break — siklni to'xtatadi

\`\`\`javascript
for (let i = 1; i <= 10; i++) {
  if (i === 5) break; // 5 da to'xtaydi
  console.log(i);
}
// 1, 2, 3, 4
\`\`\`

---

## continue — joriy takrorni o'tkazadi

\`\`\`javascript
for (let i = 1; i <= 5; i++) {
  if (i === 3) continue; // 3 ni o'tkazib yuboradi
  console.log(i);
}
// 1, 2, 4, 5
\`\`\`

---

## Xulosa

- \`break\` — butun siklni to'xtatadi
- \`continue\` — faqat joriy qadamni o'tkazib, keyingisiga o'tadi`,
      codeExamples: [
        {
          title: "break ishlatish",
          code: `// Birinchi manfiy sonni topish
let sonlar = [5, 3, 8, -2, 10, -7];
let topilgan;

for (let i = 0; i < sonlar.length; i++) {
  if (sonlar[i] < 0) {
    topilgan = sonlar[i];
    break; // Topdik, to'xtaymiz
  }
}
console.log("Birinchi manfiy:", topilgan); // -2`
        },
        {
          title: "continue ishlatish",
          code: `// Faqat juft sonlarni chiqarish
for (let i = 1; i <= 10; i++) {
  if (i % 2 !== 0) continue; // toqlarni o'tkazib yubor
  console.log(i);
}
// 2, 4, 6, 8, 10

// Nollarni hisoblamaslik
let sonlar = [5, 0, 3, 0, 8];
let yigindi = 0;
for (let i = 0; i < sonlar.length; i++) {
  if (sonlar[i] === 0) continue;
  yigindi += sonlar[i];
}
console.log("Yig'indi:", yigindi); // 16`
        }
      ],
      orderIndex: 3,
      isPublic: true,
      moduleId: mod.id,
    },
  });

  await prisma.quiz.create({ data: { title: "break va continue — Viktorina", lessonId: L3.id, questions: { create: [
    { text: "break nima qiladi?", orderIndex: 1, options: { create: [
      { text: "Siklni butunlay to'xtatadi", isCorrect: true },
      { text: "Joriy qadamni o'tkazadi", isCorrect: false },
      { text: "Dasturni yopadi", isCorrect: false },
      { text: "Xato beradi", isCorrect: false },
    ]}},
    { text: "continue nima qiladi?", orderIndex: 2, options: { create: [
      { text: "Siklni to'xtatadi", isCorrect: false },
      { text: "Joriy qadamni o'tkazib, keyingisiga o'tadi", isCorrect: true },
      { text: "Funksiyadan chiqadi", isCorrect: false },
      { text: "Siklni qaytadan boshlaydi", isCorrect: false },
    ]}},
    { text: "for(i=0;i<5;i++){if(i===2)break;} — i nechchi da to'xtaydi?", orderIndex: 3, options: { create: [
      { text: "1", isCorrect: false },
      { text: "2", isCorrect: true },
      { text: "3", isCorrect: false },
      { text: "5", isCorrect: false },
    ]}},
    { text: "for(i=0;i<5;i++){if(i===2)continue;console.log(i)} — 2 chiqadi mi?", orderIndex: 4, options: { create: [
      { text: "Ha", isCorrect: false },
      { text: "Yo'q, o'tkazib yuboriladi", isCorrect: true },
      { text: "Xato beradi", isCorrect: false },
      { text: "undefined chiqadi", isCorrect: false },
    ]}},
    { text: "break va continue ni if siz ishlatish mumkinmi?", orderIndex: 5, options: { create: [
      { text: "Ha, lekin mantiqsiz (har doim to'xtaydi/o'tkazadi)", isCorrect: true },
      { text: "Yo'q, xato beradi", isCorrect: false },
      { text: "Faqat while da", isCorrect: false },
      { text: "Faqat for da", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Birinchi bo'linuvchini toping",
    description: "## Topshiriq\n\n`birinchiBoluvchi` funksiyasini yozing. U son qabul qilib, 2 dan boshlab shu sonning birinchi bo'luvchisini qaytarsin (o'zi va 1 dan tashqari). Agar bo'luvchi topilmasa (tub son), 0 qaytarsin.\n\n### Misollar:\n```javascript\nbirinchiBoluvchi(12)  // 2\nbirinchiBoluvchi(15)  // 3\nbirinchiBoluvchi(7)   // 0 (tub son)\n```",
    starterCode: "function birinchiBoluvchi(son) {\n  // for + break ishlatib toping\n  \n}",
    hint: "for (let i=2; i<son; i++) { if (son%i===0) return i; } return 0;",
    lessonId: L3.id,
    testCases: { create: [
      { input: "birinchiBoluvchi(12)", expectedOutput: "2", orderIndex: 1 },
      { input: "birinchiBoluvchi(15)", expectedOutput: "3", orderIndex: 2 },
      { input: "birinchiBoluvchi(7)", expectedOutput: "0", orderIndex: 3 },
    ]},
  }});

  console.log("  ✅ Module 3: Sikllar — 3 dars");
}
