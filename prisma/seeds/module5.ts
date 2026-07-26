import { PrismaClient } from "@prisma/client";

export async function seedModule5(prisma: PrismaClient) {
  const mod = await prisma.module.create({
    data: {
      title: "Massivlar (Arrays)",
      description: "Bir nechta ma'lumotni tartib bilan saqlash — massivlar bilan tanishing.",
      orderIndex: 5,
    },
  });

  // ── DARS 5.1: Massiv yaratish va asosiy metodlar ──
  const L1 = await prisma.lesson.create({
    data: {
      slug: "arrays-basics",
      title: "Massiv yaratish va asosiy metodlar",
      content: `# Massiv yaratish va asosiy metodlar

Tasavvur qiling: kutubxonadagi javon. Har bir kitobning o'z joyi (raqami) bor. Birinchi kitob — 0-joy, ikkinchisi — 1-joy... 📚

Massiv — bir nechta qiymatni tartib bilan saqlaydigan struktura.

---

## Massiv yaratish

\`\`\`javascript
let mevalar = ["olma", "banan", "uzum"];
let sonlar = [10, 20, 30, 40];
let aralash = ["Ali", 25, true];
\`\`\`

---

## Element olish (indeks bilan)

\`\`\`javascript
let mevalar = ["olma", "banan", "uzum"];
console.log(mevalar[0]); // "olma"
console.log(mevalar[2]); // "uzum"
\`\`\`

Indeks 0 dan boshlanadi!

---

## Asosiy metodlar

| Metod | Vazifasi |
|-------|----------|
| push() | Oxiriga qo'shadi |
| pop() | Oxiridagini olib tashlaydi |
| unshift() | Boshiga qo'shadi |
| shift() | Boshidagini olib tashlaydi |
| length | Uzunligini beradi |

---

## Xulosa

Massiv — tartiblangan qiymatlar to'plami. Indeks 0 dan boshlanadi. push/pop — oxiri bilan, shift/unshift — boshi bilan ishlaydi.`,
      codeExamples: [
        {
          title: "Massiv yaratish va indeks",
          code: `// Massiv yaratish
let ranglar = ["qizil", "yashil", "ko'k"];
console.log(ranglar[0]); // "qizil"
console.log(ranglar[1]); // "yashil"
console.log(ranglar.length); // 3

// Elementni o'zgartirish
ranglar[1] = "sariq";
console.log(ranglar); // ["qizil", "sariq", "ko'k"]`
        },
        {
          title: "push, pop, shift, unshift",
          code: `let mevalar = ["olma", "banan"];

// Oxiriga qo'shish
mevalar.push("uzum");
console.log(mevalar); // ["olma", "banan", "uzum"]

// Oxiridagini olish
let oxirgi = mevalar.pop();
console.log(oxirgi);  // "uzum"

// Boshiga qo'shish
mevalar.unshift("anor");
console.log(mevalar); // ["anor", "olma", "banan"]

// Boshidagini olish
let birinchi = mevalar.shift();
console.log(birinchi); // "anor"`
        }
      ],
      orderIndex: 1,
      isPublic: true,
      moduleId: mod.id,
    },
  });

  await prisma.quiz.create({ data: { title: "Massiv asoslari — Viktorina", lessonId: L1.id, questions: { create: [
    { text: "Massivda birinchi element indeksi necha?", orderIndex: 1, options: { create: [
      { text: "0", isCorrect: true },
      { text: "1", isCorrect: false },
      { text: "-1", isCorrect: false },
      { text: "first", isCorrect: false },
    ]}},
    { text: "push() nima qiladi?", orderIndex: 2, options: { create: [
      { text: "Oxiriga element qo'shadi", isCorrect: true },
      { text: "Boshiga element qo'shadi", isCorrect: false },
      { text: "Elementni o'chiradi", isCorrect: false },
      { text: "Massivni tartiblaydi", isCorrect: false },
    ]}},
    { text: "let a = [1,2,3]; a.length necha?", orderIndex: 3, options: { create: [
      { text: "2", isCorrect: false },
      { text: "3", isCorrect: true },
      { text: "4", isCorrect: false },
      { text: "undefined", isCorrect: false },
    ]}},
    { text: "pop() nima qiladi?", orderIndex: 4, options: { create: [
      { text: "Oxirgi elementni olib tashlaydi va qaytaradi", isCorrect: true },
      { text: "Birinchi elementni olib tashlaydi", isCorrect: false },
      { text: "Yangi element qo'shadi", isCorrect: false },
      { text: "Massivni tozalaydi", isCorrect: false },
    ]}},
    { text: "let a = ['x','y','z']; a[1] nima?", orderIndex: 5, options: { create: [
      { text: "x", isCorrect: false },
      { text: "y", isCorrect: true },
      { text: "z", isCorrect: false },
      { text: "undefined", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Oxirgi elementni olish",
    description: "## Topshiriq\n\n`oxirgiElement` funksiyasini yozing. U massiv qabul qilib, oxirgi elementni qaytarsin. Bo'sh massiv bo'lsa `undefined` qaytarsin.\n\n### Misollar:\n```javascript\noxirgiElement([1, 2, 3])      // 3\noxirgiElement([\"a\", \"b\"])     // \"b\"\noxirgiElement([])              // undefined\n```",
    starterCode: "function oxirgiElement(massiv) {\n  // Oxirgi elementni qaytaring\n  \n}",
    hint: "return massiv[massiv.length - 1];",
    lessonId: L1.id,
    testCases: { create: [
      { input: "oxirgiElement([1, 2, 3])", expectedOutput: "3", orderIndex: 1 },
      { input: "oxirgiElement([\"a\", \"b\"])", expectedOutput: "b", orderIndex: 2 },
      { input: "oxirgiElement([])", expectedOutput: "undefined", orderIndex: 3 },
    ]},
  }});

  // ── DARS 5.2: map va filter ──
  const L2 = await prisma.lesson.create({
    data: {
      slug: "map-filter",
      title: "map va filter",
      content: `# map va filter

Tasavvur qiling: korxonada 100 ta ishchi bor. \`map\` — har biriga bonus berish (hammaga ta'sir). \`filter\` — faqat a'lochilarni tanlash (tanlab olish). 🏭

---

## map — har bir elementni o'zgartirish

map yangi massiv yaratadi, har bir element ustida funksiya bajaradi.

\`\`\`javascript
let sonlar = [1, 2, 3, 4];
let ikkihissa = sonlar.map(s => s * 2);
console.log(ikkihissa); // [2, 4, 6, 8]
\`\`\`

Asl massiv o'zgarmaydi!

---

## filter — shartga mos elementlarni tanlash

filter yangi massiv yaratadi, faqat shart true bo'lgan elementlar qoladi.

\`\`\`javascript
let sonlar = [1, 2, 3, 4, 5, 6];
let juftlar = sonlar.filter(s => s % 2 === 0);
console.log(juftlar); // [2, 4, 6]
\`\`\`

---

## map + filter birgalikda

\`\`\`javascript
let narxlar = [100, 200, 50, 300, 75];
let qimmatlar = narxlar
  .filter(n => n >= 100)   // 100+ tanlanadi
  .map(n => n * 0.9);      // 10% chegirma
console.log(qimmatlar); // [90, 180, 270]
\`\`\`

---

## Xulosa

- \`map\` — har bir elementni o'zgartiradi, yangi massiv qaytaradi
- \`filter\` — shartga mos elementlarni tanlab, yangi massiv qaytaradi
- Ikkalasi ham asl massivni o'zgartirmaydi`,
      codeExamples: [
        {
          title: "map misollar",
          code: `// Sonlarni kvadratlash
let sonlar = [2, 3, 4, 5];
let kvadratlar = sonlar.map(s => s * s);
console.log(kvadratlar); // [4, 9, 16, 25]

// Ismlarni katta harfga
let ismlar = ["ali", "vali", "gani"];
let katta = ismlar.map(ism => ism.toUpperCase());
console.log(katta); // ["ALI", "VALI", "GANI"]

// Obyektlardan ma'lumot olish
let talabalar = [{ism: "Ali", ball: 85}, {ism: "Vali", ball: 92}];
let ismLar = talabalar.map(t => t.ism);
console.log(ismLar); // ["Ali", "Vali"]`
        },
        {
          title: "filter misollar",
          code: `// Katta sonlarni tanlash
let sonlar = [5, 12, 8, 130, 44];
let kattalar = sonlar.filter(s => s > 10);
console.log(kattalar); // [12, 130, 44]

// Bo'sh stringlarni olib tashlash
let sozlar = ["salom", "", "dunyo", "", "!"];
let toliq = sozlar.filter(s => s.length > 0);
console.log(toliq); // ["salom", "dunyo", "!"]

// Yoshga qarab filtrlash
let odamlar = [{ism: "Ali", yosh: 17}, {ism: "Vali", yosh: 22}];
let kattalar2 = odamlar.filter(o => o.yosh >= 18);
console.log(kattalar2); // [{ism: "Vali", yosh: 22}]`
        }
      ],
      orderIndex: 2,
      isPublic: true,
      moduleId: mod.id,
    },
  });

  await prisma.quiz.create({ data: { title: "map va filter — Viktorina", lessonId: L2.id, questions: { create: [
    { text: "[1,2,3].map(x => x*2) natijasi?", orderIndex: 1, options: { create: [
      { text: "[2, 4, 6]", isCorrect: true },
      { text: "[1, 2, 3]", isCorrect: false },
      { text: "6", isCorrect: false },
      { text: "[2, 3, 4]", isCorrect: false },
    ]}},
    { text: "filter nima qaytaradi?", orderIndex: 2, options: { create: [
      { text: "Shartga mos elementlar massivi", isCorrect: true },
      { text: "Birinchi mos element", isCorrect: false },
      { text: "true yoki false", isCorrect: false },
      { text: "Elementlar soni", isCorrect: false },
    ]}},
    { text: "map asl massivni o'zgartiradi mi?", orderIndex: 3, options: { create: [
      { text: "Yo'q, yangi massiv yaratadi", isCorrect: true },
      { text: "Ha, o'zgartiradi", isCorrect: false },
      { text: "Ba'zan", isCorrect: false },
      { text: "Faqat const bilan", isCorrect: false },
    ]}},
    { text: "[5,10,15].filter(x => x > 7) natijasi?", orderIndex: 4, options: { create: [
      { text: "[10, 15]", isCorrect: true },
      { text: "[5, 10, 15]", isCorrect: false },
      { text: "[15]", isCorrect: false },
      { text: "10", isCorrect: false },
    ]}},
    { text: "map callback funksiyasiga nima keladi?", orderIndex: 5, options: { create: [
      { text: "Har bir element navbat bilan", isCorrect: true },
      { text: "Butun massiv", isCorrect: false },
      { text: "Faqat birinchi element", isCorrect: false },
      { text: "Massiv uzunligi", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Juft sonlarni ikkilantirish",
    description: "## Topshiriq\n\n`juftIkkilantir` funksiyasini yozing. U sonlar massivini qabul qilib, faqat juft sonlarni tanlab, ularni 2 ga ko'paytirsin.\n\n### Misollar:\n```javascript\njuftIkkilantir([1, 2, 3, 4, 5])  // [4, 8]\njuftIkkilantir([10, 15, 20])     // [20, 40]\njuftIkkilantir([1, 3, 5])        // []\n```",
    starterCode: "function juftIkkilantir(sonlar) {\n  // filter va map ishlatib yeching\n  \n}",
    hint: "return sonlar.filter(s => s % 2 === 0).map(s => s * 2);",
    lessonId: L2.id,
    testCases: { create: [
      { input: "juftIkkilantir([1, 2, 3, 4, 5])", expectedOutput: "4,8", orderIndex: 1 },
      { input: "juftIkkilantir([10, 15, 20])", expectedOutput: "20,40", orderIndex: 2 },
      { input: "juftIkkilantir([1, 3, 5])", expectedOutput: "", orderIndex: 3 },
    ]},
  }});

  // ── DARS 5.3: find va reduce ──
  const L3 = await prisma.lesson.create({
    data: {
      slug: "find-reduce",
      title: "find va reduce",
      content: `# find va reduce

\`find\` — bozorda eng arzon narsani topishga o'xshaydi. Birinchi mos kelganini olasiz va to'xtaysiz. 🔍

\`reduce\` — hammasini yig'ib jami hisoblash. Savatdagi narxlarni qo'shib, umumiy summani topasiz. 🧮

---

## find — birinchi mos elementni topish

\`\`\`javascript
let sonlar = [3, 7, 2, 9, 4];
let birinchiKatta = sonlar.find(s => s > 5);
console.log(birinchiKatta); // 7
\`\`\`

Faqat **birinchi** mos elementni qaytaradi (massiv emas!). Topilmasa — \`undefined\`.

---

## reduce — yig'ish (akkumulyatsiya)

\`\`\`javascript
let sonlar = [1, 2, 3, 4, 5];
let yigindi = sonlar.reduce((jam, son) => jam + son, 0);
console.log(yigindi); // 15
\`\`\`

- **jam** — to'plangan natija (akkumulyator)
- **son** — joriy element
- **0** — boshlang'ich qiymat

---

## Xulosa

- \`find\` — birinchi mos element (yoki undefined)
- \`reduce\` — massivni bitta qiymatga aylantirish`,
      codeExamples: [
        {
          title: "find misollar",
          code: `// Birinchi manfiy son
let sonlar = [5, 3, -2, 8, -7];
let manfiy = sonlar.find(s => s < 0);
console.log(manfiy); // -2

// Obyektdan topish
let mahsulotlar = [
  {nom: "Olma", narx: 5000},
  {nom: "Banan", narx: 12000},
  {nom: "Uzum", narx: 8000}
];
let qimmat = mahsulotlar.find(m => m.narx > 10000);
console.log(qimmat.nom); // "Banan"`
        },
        {
          title: "reduce misollar",
          code: `// Sonlar yig'indisi
let sonlar = [10, 20, 30];
let jami = sonlar.reduce((sum, s) => sum + s, 0);
console.log(jami); // 60

// Eng katta son
let arr = [5, 12, 3, 8, 25, 7];
let max = arr.reduce((eng, s) => s > eng ? s : eng, arr[0]);
console.log(max); // 25

// So'zlarni birlashtirish
let sozlar = ["Men", "JavaScript", "o'rganaman"];
let gap = sozlar.reduce((s, soz) => s + " " + soz);
console.log(gap); // "Men JavaScript o'rganaman"`
        }
      ],
      orderIndex: 3,
      isPublic: true,
      moduleId: mod.id,
    },
  });

  await prisma.quiz.create({ data: { title: "find va reduce — Viktorina", lessonId: L3.id, questions: { create: [
    { text: "find nima qaytaradi?", orderIndex: 1, options: { create: [
      { text: "Birinchi mos elementni", isCorrect: true },
      { text: "Barcha mos elementlarni", isCorrect: false },
      { text: "Indeksni", isCorrect: false },
      { text: "true/false", isCorrect: false },
    ]}},
    { text: "[1,2,3].reduce((a,b)=>a+b, 0) natijasi?", orderIndex: 2, options: { create: [
      { text: "6", isCorrect: true },
      { text: "3", isCorrect: false },
      { text: "[1,2,3]", isCorrect: false },
      { text: "0", isCorrect: false },
    ]}},
    { text: "find element topmasa nima qaytaradi?", orderIndex: 3, options: { create: [
      { text: "undefined", isCorrect: true },
      { text: "null", isCorrect: false },
      { text: "false", isCorrect: false },
      { text: "-1", isCorrect: false },
    ]}},
    { text: "reduce ning 2-argumenti nima?", orderIndex: 4, options: { create: [
      { text: "Boshlang'ich qiymat", isCorrect: true },
      { text: "Oxirgi element", isCorrect: false },
      { text: "Massiv uzunligi", isCorrect: false },
      { text: "Callback funksiya", isCorrect: false },
    ]}},
    { text: "[10,20,30].find(x => x > 15) natijasi?", orderIndex: 5, options: { create: [
      { text: "20", isCorrect: true },
      { text: "30", isCorrect: false },
      { text: "[20, 30]", isCorrect: false },
      { text: "true", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Massiv yig'indisi",
    description: "## Topshiriq\n\n`massivYigindi` funksiyasini yozing. U sonlar massivini qabul qilib, reduce yordamida yig'indisini qaytarsin.\n\n### Misollar:\n```javascript\nmassivYigindi([1, 2, 3, 4, 5])  // 15\nmassivYigindi([10, 20, 30])     // 60\nmassivYigindi([])               // 0\n```",
    starterCode: "function massivYigindi(sonlar) {\n  // reduce ishlatib yig'indini hisoblang\n  \n}",
    hint: "return sonlar.reduce((jam, son) => jam + son, 0);",
    lessonId: L3.id,
    testCases: { create: [
      { input: "massivYigindi([1, 2, 3, 4, 5])", expectedOutput: "15", orderIndex: 1 },
      { input: "massivYigindi([10, 20, 30])", expectedOutput: "60", orderIndex: 2 },
      { input: "massivYigindi([])", expectedOutput: "0", orderIndex: 3 },
    ]},
  }});

  // ── DARS 5.4: sort va boshqa metodlar ──
  const L4 = await prisma.lesson.create({
    data: {
      slug: "sort-methods",
      title: "sort va boshqa metodlar",
      content: `# sort va boshqa metodlar

\`sort\` — o'quvchilarni boy-basta (balandlikka qarab) qo'yishga o'xshaydi. Tartibga solish! 📏

---

## sort — tartiblash

\`\`\`javascript
// Stringlarni alifbo bo'yicha
let mevalar = ["banan", "olma", "anor"];
mevalar.sort();
console.log(mevalar); // ["anor", "banan", "olma"]

// Sonlarni tartiblash (compare function kerak!)
let sonlar = [40, 1, 5, 200];
sonlar.sort((a, b) => a - b); // Kichikdan kattaga
console.log(sonlar); // [1, 5, 40, 200]
\`\`\`

---

## reverse — teskari aylantirish

\`\`\`javascript
let arr = [1, 2, 3];
arr.reverse();
console.log(arr); // [3, 2, 1]
\`\`\`

---

## slice — kesish (asl massiv o'zgarmaydi)

\`\`\`javascript
let arr = [1, 2, 3, 4, 5];
let kesim = arr.slice(1, 4);
console.log(kesim); // [2, 3, 4]
\`\`\`

---

## splice — qo'shish/o'chirish (asl massiv o'zgaradi)

\`\`\`javascript
let arr = [1, 2, 3, 4, 5];
arr.splice(2, 1); // 2-indeksdan 1 ta o'chirish
console.log(arr); // [1, 2, 4, 5]
\`\`\`

---

## includes va indexOf

\`\`\`javascript
let arr = [1, 2, 3];
console.log(arr.includes(2));  // true
console.log(arr.indexOf(3));   // 2
console.log(arr.indexOf(99));  // -1
\`\`\`

---

## Xulosa

- sort — tartiblaydi (sonlar uchun compare kerak)
- slice — nusxa oladi, splice — o'zgartiradi
- includes — bor/yo'q, indexOf — joyi`,
      codeExamples: [
        {
          title: "sort va reverse",
          code: `// Sonlarni kichikdan kattaga
let baholar = [85, 92, 78, 95, 88];
baholar.sort((a, b) => a - b);
console.log(baholar); // [78, 85, 88, 92, 95]

// Kattadan kichikga
baholar.sort((a, b) => b - a);
console.log(baholar); // [95, 92, 88, 85, 78]

// Teskari aylantirish
let harflar = ["a", "b", "c", "d"];
harflar.reverse();
console.log(harflar); // ["d", "c", "b", "a"]`
        },
        {
          title: "slice, splice, includes",
          code: `// slice — nusxa
let sonlar = [10, 20, 30, 40, 50];
let qism = sonlar.slice(1, 3);
console.log(qism);   // [20, 30]
console.log(sonlar); // [10, 20, 30, 40, 50] — o'zgarmadi

// splice — o'zgartirish
let ranglar = ["qizil", "yashil", "ko'k"];
ranglar.splice(1, 0, "sariq"); // 1-joyga qo'shish
console.log(ranglar); // ["qizil", "sariq", "yashil", "ko'k"]

// includes
console.log([1,2,3].includes(2)); // true
console.log([1,2,3].includes(5)); // false`
        }
      ],
      orderIndex: 4,
      isPublic: true,
      moduleId: mod.id,
    },
  });

  await prisma.quiz.create({ data: { title: "sort va metodlar — Viktorina", lessonId: L4.id, questions: { create: [
    { text: "[3,1,2].sort((a,b)=>a-b) natijasi?", orderIndex: 1, options: { create: [
      { text: "[1, 2, 3]", isCorrect: true },
      { text: "[3, 2, 1]", isCorrect: false },
      { text: "[3, 1, 2]", isCorrect: false },
      { text: "Xato", isCorrect: false },
    ]}},
    { text: "slice asl massivni o'zgartiradi mi?", orderIndex: 2, options: { create: [
      { text: "Yo'q", isCorrect: true },
      { text: "Ha", isCorrect: false },
      { text: "Ba'zan", isCorrect: false },
      { text: "Faqat string da", isCorrect: false },
    ]}},
    { text: "[1,2,3].includes(2) nima qaytaradi?", orderIndex: 3, options: { create: [
      { text: "true", isCorrect: true },
      { text: "1", isCorrect: false },
      { text: "2", isCorrect: false },
      { text: "false", isCorrect: false },
    ]}},
    { text: "indexOf element topmasa nima qaytaradi?", orderIndex: 4, options: { create: [
      { text: "-1", isCorrect: true },
      { text: "0", isCorrect: false },
      { text: "undefined", isCorrect: false },
      { text: "false", isCorrect: false },
    ]}},
    { text: "splice va slice farqi?", orderIndex: 5, options: { create: [
      { text: "splice o'zgartiradi, slice nusxa oladi", isCorrect: true },
      { text: "Farqi yo'q", isCorrect: false },
      { text: "slice o'zgartiradi, splice nusxa oladi", isCorrect: false },
      { text: "Ikkalasi ham o'zgartiradi", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Massivni tartiblash",
    description: "## Topshiriq\n\n`tartibla` funksiyasini yozing. U sonlar massivini qabul qilib, kattadan kichikga tartiblangan YANGI massiv qaytarsin (asl massivni o'zgartirmasin).\n\n### Misollar:\n```javascript\ntartibla([3, 1, 4, 1, 5])  // [5, 4, 3, 1, 1]\ntartibla([10, 5, 20])      // [20, 10, 5]\ntartibla([1])              // [1]\n```",
    starterCode: "function tartibla(sonlar) {\n  // Yangi massiv yaratib, kattadan kichikga tartiblang\n  \n}",
    hint: "return [...sonlar].sort((a, b) => b - a);",
    lessonId: L4.id,
    testCases: { create: [
      { input: "tartibla([3, 1, 4, 1, 5])", expectedOutput: "5,4,3,1,1", orderIndex: 1 },
      { input: "tartibla([10, 5, 20])", expectedOutput: "20,10,5", orderIndex: 2 },
      { input: "tartibla([1])", expectedOutput: "1", orderIndex: 3 },
    ]},
  }});

  console.log("  ✅ Module 5: Massivlar — 4 dars");
}
