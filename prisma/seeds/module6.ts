import { PrismaClient } from "@prisma/client";

export async function seedModule6(prisma: PrismaClient) {
  const mod = await prisma.module.create({
    data: {
      title: "Obyektlar (Objects)",
      description: "Haqiqiy dunyo narsalarini kodda ifodalash — obyektlar bilan tanishing.",
      orderIndex: 6,
    },
  });

  // ── DARS 6.1: Obyekt asoslari ──
  const L1 = await prisma.lesson.create({
    data: {
      slug: "objects-basics",
      title: "Obyekt asoslari",
      content: `# Obyekt asoslari

Tasavvur qiling: pasportingiz. Unda ism, familiya, tug'ilgan sana, manzil — barchasi bitta joyda saqlangan. 🪪

Obyekt — kalit-qiymat juftlaridan tashkil topgan ma'lumot strukturasi.

---

## Obyekt yaratish

\`\`\`javascript
let odam = {
  ism: "Ali",
  yosh: 25,
  kasb: "dasturchi"
};
\`\`\`

---

## Xossalarga murojaat

\`\`\`javascript
// Nuqta bilan
console.log(odam.ism);  // "Ali"

// Qavs bilan
console.log(odam["yosh"]); // 25
\`\`\`

---

## Xossa qo'shish va o'zgartirish

\`\`\`javascript
odam.shahar = "Toshkent";  // Yangi xossa
odam.yosh = 26;            // O'zgartirish
delete odam.kasb;          // O'chirish
\`\`\`

---

## Metodlar (funksiya xossa)

\`\`\`javascript
let odam = {
  ism: "Ali",
  salomlash() {
    return "Salom, men " + this.ism;
  }
};
console.log(odam.salomlash()); // Salom, men Ali
\`\`\`

---

## Xulosa

- Obyekt — kalit:qiymat juftlari
- Nuqta yoki qavs bilan murojaat
- this — obyektning o'ziga ishora`,
      codeExamples: [
        {
          title: "Obyekt yaratish va murojaat",
          code: `// Obyekt yaratish
let mashina = {
  rang: "qora",
  model: "Malibu",
  yil: 2022,
  yurgani: 15000
};

// Xossalarga murojaat
console.log(mashina.model);    // "Malibu"
console.log(mashina["yil"]);   // 2022

// Yangi xossa qo'shish
mashina.egasi = "Ali";
console.log(mashina.egasi);    // "Ali"

// O'chirish
delete mashina.yurgani;`
        },
        {
          title: "Metodlar va this",
          code: `let kalkulyator = {
  a: 0,
  b: 0,
  kiritish(x, y) {
    this.a = x;
    this.b = y;
  },
  qoshish() {
    return this.a + this.b;
  },
  ayirish() {
    return this.a - this.b;
  }
};

kalkulyator.kiritish(10, 3);
console.log(kalkulyator.qoshish());  // 13
console.log(kalkulyator.ayirish());  // 7`
        }
      ],
      orderIndex: 1,
      isPublic: true,
      moduleId: mod.id,
    },
  });

  await prisma.quiz.create({ data: { title: "Obyekt asoslari — Viktorina", lessonId: L1.id, questions: { create: [
    { text: "Obyektda ma'lumot qanday saqlanadi?", orderIndex: 1, options: { create: [
      { text: "Kalit-qiymat juftlarida", isCorrect: true },
      { text: "Indeks bilan", isCorrect: false },
      { text: "Faqat stringlarda", isCorrect: false },
      { text: "Tartib bilan", isCorrect: false },
    ]}},
    { text: "let o = {x: 5}; o.x nima?", orderIndex: 2, options: { create: [
      { text: "5", isCorrect: true },
      { text: "x", isCorrect: false },
      { text: "undefined", isCorrect: false },
      { text: "{x: 5}", isCorrect: false },
    ]}},
    { text: "this kalit so'zi nimaga ishora qiladi?", orderIndex: 3, options: { create: [
      { text: "Obyektning o'ziga", isCorrect: true },
      { text: "Global scope ga", isCorrect: false },
      { text: "Funksiyaga", isCorrect: false },
      { text: "Window ga", isCorrect: false },
    ]}},
    { text: "Obyektga yangi xossa qanday qo'shiladi?", orderIndex: 4, options: { create: [
      { text: "obj.yangiXossa = qiymat", isCorrect: true },
      { text: "obj.push(qiymat)", isCorrect: false },
      { text: "obj.add(kalit, qiymat)", isCorrect: false },
      { text: "new obj.xossa", isCorrect: false },
    ]}},
    { text: "delete obj.xossa nima qiladi?", orderIndex: 5, options: { create: [
      { text: "Xossani o'chiradi", isCorrect: true },
      { text: "Qiymatni 0 ga tenglab qo'yadi", isCorrect: false },
      { text: "Butun obyektni o'chiradi", isCorrect: false },
      { text: "Xato beradi", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Obyekt yaratish",
    description: "## Topshiriq\n\n`talaba` funksiyasini yozing. U `ism`, `yosh`, `ball` parametrlarini qabul qilib, obyekt qaytarsin. Obyektda qo'shimcha `holat` xossasi bo'lsin: ball >= 60 bo'lsa \"O'tdi\", aks holda \"Yiqildi\".\n\n### Misollar:\n```javascript\ntalaba(\"Ali\", 20, 85)   // {ism:\"Ali\", yosh:20, ball:85, holat:\"O'tdi\"}\ntalaba(\"Vali\", 19, 45)  // {ism:\"Vali\", yosh:19, ball:45, holat:\"Yiqildi\"}\ntalaba(\"Gani\", 21, 60)  // {ism:\"Gani\", yosh:21, ball:60, holat:\"O'tdi\"}\n```",
    starterCode: "function talaba(ism, yosh, ball) {\n  // Obyekt yaratib qaytaring\n  \n}",
    hint: "return { ism, yosh, ball, holat: ball >= 60 ? \"O'tdi\" : \"Yiqildi\" };",
    lessonId: L1.id,
    testCases: { create: [
      { input: "JSON.stringify(talaba(\"Ali\", 20, 85))", expectedOutput: "{\"ism\":\"Ali\",\"yosh\":20,\"ball\":85,\"holat\":\"O'tdi\"}", orderIndex: 1 },
      { input: "JSON.stringify(talaba(\"Vali\", 19, 45))", expectedOutput: "{\"ism\":\"Vali\",\"yosh\":19,\"ball\":45,\"holat\":\"Yiqildi\"}", orderIndex: 2 },
      { input: "JSON.stringify(talaba(\"Gani\", 21, 60))", expectedOutput: "{\"ism\":\"Gani\",\"yosh\":21,\"ball\":60,\"holat\":\"O'tdi\"}", orderIndex: 3 },
    ]},
  }});

  // ── DARS 6.2: Destrukturizatsiya ──
  const L2 = await prisma.lesson.create({
    data: {
      slug: "destructuring",
      title: "Destrukturizatsiya",
      content: `# Destrukturizatsiya

Tasavvur qiling: sumkangizda telefon, kalit, hamyon bor. Destrukturizatsiya — sumkadan kerakli narsalarni birma-bir chiqarib, alohida joylarga qo'yish. 🎒

---

## Object Destructuring

\`\`\`javascript
let odam = { ism: "Ali", yosh: 25, shahar: "Toshkent" };

// Eskicha
let ism = odam.ism;
let yosh = odam.yosh;

// Destrukturizatsiya bilan
let { ism, yosh, shahar } = odam;
console.log(ism);    // "Ali"
console.log(shahar); // "Toshkent"
\`\`\`

---

## Array Destructuring

\`\`\`javascript
let ranglar = ["qizil", "yashil", "ko'k"];
let [birinchi, ikkinchi, uchinchi] = ranglar;
console.log(birinchi); // "qizil"
\`\`\`

---

## Default qiymatlar

\`\`\`javascript
let { ism, maosh = 5000 } = { ism: "Ali" };
console.log(maosh); // 5000 (default)
\`\`\`

---

## Qayta nomlash

\`\`\`javascript
let { ism: fullName } = { ism: "Ali" };
console.log(fullName); // "Ali"
\`\`\`

---

## Xulosa

- Object: \`{ kalit } = obj\`
- Array: \`[a, b] = arr\`
- Default va qayta nomlash ham mumkin`,
      codeExamples: [
        {
          title: "Object destrukturizatsiya",
          code: `// Oddiy destrukturizatsiya
let mahsulot = {
  nomi: "Telefon",
  narxi: 5000000,
  brend: "Samsung"
};
let { nomi, narxi, brend } = mahsulot;
console.log(nomi);  // "Telefon"
console.log(narxi); // 5000000

// Funksiya parametrida
function chiqar({ ism, yosh }) {
  console.log(ism + " — " + yosh + " yosh");
}
chiqar({ ism: "Ali", yosh: 25 }); // Ali — 25 yosh`
        },
        {
          title: "Array destrukturizatsiya va nested",
          code: `// Array
let [birinchi, , uchinchi] = [10, 20, 30];
console.log(birinchi);  // 10
console.log(uchinchi);  // 30 (ikkinchini o'tkazib yubordik)

// Nested (ichma-ich)
let kompaniya = {
  nomi: "TechCo",
  manzil: {
    shahar: "Toshkent",
    tuman: "Chilonzor"
  }
};
let { manzil: { shahar, tuman } } = kompaniya;
console.log(shahar); // "Toshkent"
console.log(tuman);  // "Chilonzor"`
        }
      ],
      orderIndex: 2,
      isPublic: true,
      moduleId: mod.id,
    },
  });

  await prisma.quiz.create({ data: { title: "Destrukturizatsiya — Viktorina", lessonId: L2.id, questions: { create: [
    { text: "let {x} = {x:5, y:10}; x nima?", orderIndex: 1, options: { create: [
      { text: "5", isCorrect: true },
      { text: "10", isCorrect: false },
      { text: "{x:5}", isCorrect: false },
      { text: "undefined", isCorrect: false },
    ]}},
    { text: "let [a,b] = [1,2,3]; b nima?", orderIndex: 2, options: { create: [
      { text: "2", isCorrect: true },
      { text: "1", isCorrect: false },
      { text: "3", isCorrect: false },
      { text: "[2,3]", isCorrect: false },
    ]}},
    { text: "let {a = 10} = {}; a nima?", orderIndex: 3, options: { create: [
      { text: "10 (default qiymat)", isCorrect: true },
      { text: "undefined", isCorrect: false },
      { text: "null", isCorrect: false },
      { text: "Xato", isCorrect: false },
    ]}},
    { text: "let {ism: name} = {ism:'Ali'}; name nima?", orderIndex: 4, options: { create: [
      { text: "Ali", isCorrect: true },
      { text: "ism", isCorrect: false },
      { text: "undefined", isCorrect: false },
      { text: "Xato", isCorrect: false },
    ]}},
    { text: "Destrukturizatsiya nima uchun kerak?", orderIndex: 5, options: { create: [
      { text: "Kodning qisqa va o'qilishi oson bo'lishi uchun", isCorrect: true },
      { text: "Dastur tezroq ishlashi uchun", isCorrect: false },
      { text: "Xato oldini olish uchun", isCorrect: false },
      { text: "Xotira tejash uchun", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Destrukturizatsiya amaliyot",
    description: "## Topshiriq\n\n`tuliqIsm` funksiyasini yozing. U obyekt qabul qilsin ({ism, familiya, yosh}) va \"Familiya Ism (yosh)\" formatida string qaytarsin.\n\n### Misollar:\n```javascript\ntuliqIsm({ism: \"Ali\", familiya: \"Valiyev\", yosh: 25})\n// \"Valiyev Ali (25)\"\ntuliqIsm({ism: \"Laylo\", familiya: \"Karimova\", yosh: 22})\n// \"Karimova Laylo (22)\"\ntuliqIsm({ism: \"Jasur\", familiya: \"Toshmatov\", yosh: 30})\n// \"Toshmatov Jasur (30)\"\n```",
    starterCode: "function tuliqIsm({ ism, familiya, yosh }) {\n  // Destrukturizatsiya ishlatib string qaytaring\n  \n}",
    hint: "return familiya + \" \" + ism + \" (\" + yosh + \")\";",
    lessonId: L2.id,
    testCases: { create: [
      { input: "tuliqIsm({ism: \"Ali\", familiya: \"Valiyev\", yosh: 25})", expectedOutput: "Valiyev Ali (25)", orderIndex: 1 },
      { input: "tuliqIsm({ism: \"Laylo\", familiya: \"Karimova\", yosh: 22})", expectedOutput: "Karimova Laylo (22)", orderIndex: 2 },
      { input: "tuliqIsm({ism: \"Jasur\", familiya: \"Toshmatov\", yosh: 30})", expectedOutput: "Toshmatov Jasur (30)", orderIndex: 3 },
    ]},
  }});

  // ── DARS 6.3: Spread va Rest operator ──
  const L3 = await prisma.lesson.create({
    data: {
      slug: "spread-rest",
      title: "Spread va Rest operator",
      content: `# Spread va Rest operator (...)

Bitta belgi — uch nuqta (\`...\`), lekin ikki xil vazifa:

- **Spread** — quti ichidagilarni stolga yoyish 📦➡️🍎🍊🍇
- **Rest** — stoldagilarni qutiga yig'ish 🍎🍊🍇➡️📦

---

## Spread — yoyish

\`\`\`javascript
// Massivni yoyish
let mevalar = ["olma", "banan"];
let barchasi = [...mevalar, "uzum", "anor"];
console.log(barchasi); // ["olma", "banan", "uzum", "anor"]

// Obyektni yoyish (nusxa olish)
let odam = { ism: "Ali", yosh: 25 };
let nusxa = { ...odam, shahar: "Toshkent" };
console.log(nusxa); // {ism:"Ali", yosh:25, shahar:"Toshkent"}
\`\`\`

---

## Rest — yig'ish

\`\`\`javascript
// Funksiya parametrida
function yigindi(...sonlar) {
  return sonlar.reduce((a, b) => a + b, 0);
}
console.log(yigindi(1, 2, 3)); // 6

// Destrukturizatsiyada
let [birinchi, ...qolganlari] = [1, 2, 3, 4, 5];
console.log(birinchi);    // 1
console.log(qolganlari);  // [2, 3, 4, 5]
\`\`\`

---

## Nusxa olish (Shallow Copy)

\`\`\`javascript
let asl = [1, 2, 3];
let nusxa = [...asl]; // Mustaqil nusxa
nusxa.push(4);
console.log(asl);   // [1, 2, 3] — o'zgarmadi
console.log(nusxa); // [1, 2, 3, 4]
\`\`\`

---

## Xulosa

- Spread (\`...\`) — yoyadi: massiv/obyektni ochib qo'shadi
- Rest (\`...\`) — yig'adi: qolgan elementlarni massivga to'playdi
- Nusxa olish va birlashtirish uchun juda qulay`,
      codeExamples: [
        {
          title: "Spread misollar",
          code: `// Massivlarni birlashtirish
let mevalar = ["olma", "banan"];
let sabzavotlar = ["sabzi", "kartoshka"];
let hammasi = [...mevalar, ...sabzavotlar];
console.log(hammasi);
// ["olma", "banan", "sabzi", "kartoshka"]

// Obyektni nusxalash va o'zgartirish
let sozlama = { tema: "qorong'u", til: "uz" };
let yangi = { ...sozlama, tema: "yorug'" };
console.log(yangi); // {tema: "yorug'", til: "uz"}`
        },
        {
          title: "Rest misollar",
          code: `// Noma'lum miqdordagi argument
function engKatta(...sonlar) {
  return Math.max(...sonlar);
}
console.log(engKatta(5, 2, 8, 1)); // 8

// Obyekt destrukturizatsiyada rest
let { ism, ...qolgan } = {
  ism: "Ali",
  yosh: 25,
  shahar: "Toshkent"
};
console.log(ism);    // "Ali"
console.log(qolgan); // {yosh: 25, shahar: "Toshkent"}`
        }
      ],
      orderIndex: 3,
      isPublic: true,
      moduleId: mod.id,
    },
  });

  await prisma.quiz.create({ data: { title: "Spread va Rest — Viktorina", lessonId: L3.id, questions: { create: [
    { text: "...arr funksiya parametrida nima deyiladi?", orderIndex: 1, options: { create: [
      { text: "Rest operator", isCorrect: true },
      { text: "Spread operator", isCorrect: false },
      { text: "Destrukturizatsiya", isCorrect: false },
      { text: "Default qiymat", isCorrect: false },
    ]}},
    { text: "[...arr] nima qiladi?", orderIndex: 2, options: { create: [
      { text: "Massivning nusxasini yaratadi", isCorrect: true },
      { text: "Massivni o'chiradi", isCorrect: false },
      { text: "Massivni tartiblaydi", isCorrect: false },
      { text: "Xato beradi", isCorrect: false },
    ]}},
    { text: "let [a, ...b] = [1,2,3]; b nima?", orderIndex: 3, options: { create: [
      { text: "[2, 3]", isCorrect: true },
      { text: "2", isCorrect: false },
      { text: "[1, 2, 3]", isCorrect: false },
      { text: "3", isCorrect: false },
    ]}},
    { text: "Spread va Rest farqi?", orderIndex: 4, options: { create: [
      { text: "Spread yoyadi, Rest yig'adi", isCorrect: true },
      { text: "Farqi yo'q", isCorrect: false },
      { text: "Spread yig'adi, Rest yoyadi", isCorrect: false },
      { text: "Spread faqat massiv, Rest faqat obyekt uchun", isCorrect: false },
    ]}},
    { text: "{...obj, x:1} — bu nima qiladi?", orderIndex: 5, options: { create: [
      { text: "obj nusxasiga x:1 qo'shadi", isCorrect: true },
      { text: "obj ga x:1 qo'shadi", isCorrect: false },
      { text: "Xato beradi", isCorrect: false },
      { text: "obj ni o'chiradi", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Massivlarni birlashtirish",
    description: "## Topshiriq\n\n`birlashtir` funksiyasini yozing. U ikkita massivni qabul qilib, ularni birlashtirib, takrorlanuvchi elementlarni olib tashlab qaytarsin.\n\n### Misollar:\n```javascript\nbirlashtir([1, 2, 3], [3, 4, 5])       // [1, 2, 3, 4, 5]\nbirlashtir([\"a\", \"b\"], [\"b\", \"c\"])     // [\"a\", \"b\", \"c\"]\nbirlashtir([1, 1], [1, 1])              // [1]\n```",
    starterCode: "function birlashtir(arr1, arr2) {\n  // Spread va Set ishlatib yeching\n  \n}",
    hint: "return [...new Set([...arr1, ...arr2])];",
    lessonId: L3.id,
    testCases: { create: [
      { input: "birlashtir([1, 2, 3], [3, 4, 5])", expectedOutput: "1,2,3,4,5", orderIndex: 1 },
      { input: "birlashtir([\"a\", \"b\"], [\"b\", \"c\"])", expectedOutput: "a,b,c", orderIndex: 2 },
      { input: "birlashtir([1, 1], [1, 1])", expectedOutput: "1", orderIndex: 3 },
    ]},
  }});

  console.log("  ✅ Module 6: Obyektlar — 3 dars");
}
