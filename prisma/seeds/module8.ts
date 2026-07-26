import { PrismaClient } from "@prisma/client";

export async function seedModule8(prisma: PrismaClient) {
  const mod = await prisma.module.create({
    data: {
      title: "Ilg'or funksiyalar",
      description: "Professional JavaScript — callback, closure va boshqa ilg'or tushunchalar.",
      orderIndex: 8,
    },
  });

  // ── DARS 8.1: Callback va Higher Order Functions ──
  const L1 = await prisma.lesson.create({
    data: {
      slug: "callbacks-hof",
      title: "Callback va Higher Order Functions",
      content: `# Callback va Higher Order Functions

Tasavvur qiling: do'stingizga telefon raqamingizni qoldirasiz — "Kerak bo'lganda meni chaqir". Bu — callback! Siz funksiyani boshqa funksiyaga berasiz, u kerak paytda chaqiradi. 📞

---

## Callback nima?

Callback — boshqa funksiyaga argument sifatida beriladigan funksiya.

\`\`\`javascript
function salomlash(ism, callback) {
  let xabar = "Salom, " + ism;
  callback(xabar); // Callback chaqirildi
}

salomlash("Ali", function(matn) {
  console.log(matn); // "Salom, Ali"
});
\`\`\`

---

## Higher Order Function (HOF) nima?

HOF — funksiya qabul qiladigan yoki funksiya qaytaradigan funksiya.

\`\`\`javascript
// Funksiya qabul qiladi
function takrorla(n, fn) {
  for (let i = 0; i < n; i++) {
    fn(i);
  }
}
takrorla(3, i => console.log("Qadam:", i));
\`\`\`

---

## Amaliy misollar

Massiv metodlari — HOF:
- \`map(fn)\` — har elementga fn qo'llaydi
- \`filter(fn)\` — fn true qaytarganlarni tanlaydi
- \`forEach(fn)\` — har element uchun fn chaqiradi

---

## Xulosa

- Callback — boshqa funksiyaga argument bo'lgan funksiya
- HOF — funksiya qabul qiluvchi yoki qaytaruvchi funksiya
- map, filter, forEach — HOF ning amaliy misollari`,
      codeExamples: [
        {
          title: "Callback misollar",
          code: `// Oddiy callback
function ishBajar(vazifa, tugaganda) {
  console.log("Bajarilmoqda: " + vazifa);
  tugaganda(vazifa + " — tayyor!");
}

ishBajar("Yuklash", function(natija) {
  console.log(natija); // "Yuklash — tayyor!"
});

// setTimeout — callback bilan
setTimeout(function() {
  console.log("2 sekunddan keyin!");
}, 2000);

// Arrow bilan
setTimeout(() => console.log("Qisqa callback!"), 1000);`
        },
        {
          title: "Higher Order Functions",
          code: `// HOF — funksiya qaytaradi
function kopaytirgich(koeffitsient) {
  return function(son) {
    return son * koeffitsient;
  };
}

const ikkiHissa = kopaytirgich(2);
const uchHissa = kopaytirgich(3);

console.log(ikkiHissa(5));  // 10
console.log(uchHissa(5));   // 15

// Massiv bilan amaliy HOF
let sonlar = [1, 2, 3, 4, 5];
sonlar.forEach((son, indeks) => {
  console.log(indeks + ": " + son);
});`
        }
      ],
      orderIndex: 1,
      isPublic: true,
      moduleId: mod.id,
    },
  });

  await prisma.quiz.create({ data: { title: "Callback va HOF — Viktorina", lessonId: L1.id, questions: { create: [
    { text: "Callback funksiya nima?", orderIndex: 1, options: { create: [
      { text: "Boshqa funksiyaga argument sifatida berilgan funksiya", isCorrect: true },
      { text: "Qaytish qiymati bo'lgan funksiya", isCorrect: false },
      { text: "Faqat setTimeout da ishlatiladi", isCorrect: false },
      { text: "Xato tekshiruvchi funksiya", isCorrect: false },
    ]}},
    { text: "Higher Order Function nima?", orderIndex: 2, options: { create: [
      { text: "Funksiya qabul qiladigan yoki qaytaradigan funksiya", isCorrect: true },
      { text: "Juda uzun funksiya", isCorrect: false },
      { text: "Class ichidagi funksiya", isCorrect: false },
      { text: "Faqat arrow funksiya", isCorrect: false },
    ]}},
    { text: "map, filter, forEach — bular nima?", orderIndex: 3, options: { create: [
      { text: "Higher Order Functions", isCorrect: true },
      { text: "Oddiy funksiyalar", isCorrect: false },
      { text: "Kalit so'zlar", isCorrect: false },
      { text: "Operatorlar", isCorrect: false },
    ]}},
    { text: "setTimeout(fn, 1000) — fn qachon chaqiriladi?", orderIndex: 4, options: { create: [
      { text: "1 sekunddan keyin", isCorrect: true },
      { text: "Darhol", isCorrect: false },
      { text: "Hech qachon", isCorrect: false },
      { text: "Dastur tugaganda", isCorrect: false },
    ]}},
    { text: "function f(g){g();} — g bu yerda nima?", orderIndex: 5, options: { create: [
      { text: "Callback funksiya", isCorrect: true },
      { text: "O'zgaruvchi", isCorrect: false },
      { text: "Obyekt", isCorrect: false },
      { text: "Massiv", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "O'z map funksiyangiz",
    description: "## Topshiriq\n\n`ozMap` funksiyasini yozing. U massiv va callback qabul qilib, har bir elementga callback ni qo'llab, yangi massiv qaytarsin (o'rnatilgan .map ishlatmang!).\n\n### Misollar:\n```javascript\nozMap([1, 2, 3], x => x * 2)     // [2, 4, 6]\nozMap([\"a\", \"b\"], s => s + \"!\")  // [\"a!\", \"b!\"]\nozMap([10, 20], x => x / 2)      // [5, 10]\n```",
    starterCode: "function ozMap(massiv, callback) {\n  // for sikli bilan o'z map funksiyangizni yozing\n  \n}",
    hint: "let natija = []; for (let i = 0; i < massiv.length; i++) { natija.push(callback(massiv[i])); } return natija;",
    lessonId: L1.id,
    testCases: { create: [
      { input: "ozMap([1, 2, 3], x => x * 2)", expectedOutput: "2,4,6", orderIndex: 1 },
      { input: "ozMap([\"a\", \"b\"], s => s + \"!\")", expectedOutput: "a!,b!", orderIndex: 2 },
      { input: "ozMap([10, 20], x => x / 2)", expectedOutput: "5,10", orderIndex: 3 },
    ]},
  }});

  // ── DARS 8.2: Closures (Yopilmalar) ──
  const L2 = await prisma.lesson.create({
    data: {
      slug: "closures",
      title: "Closures (Yopilmalar)",
      content: `# Closures (Yopilmalar)

Tasavvur qiling: bir odam yillar oldin boshqa shaharga ko'chib ketgan, lekin bolaligidag xotiralarni hali ham eslaydi. Closure ham shunday — funksiya o'z "tug'ilgan muhiti"ni eslab qoladi, hatto u muhit tugasa ham. 🧠

---

## Closure nima?

Closure — funksiya o'zi yaratilgan scope dagi o'zgaruvchilarga murojaat qila oladigan mexanizm.

\`\`\`javascript
function tashqari() {
  let son = 0;
  
  function ichki() {
    son++;
    return son;
  }
  
  return ichki;
}

let sanagich = tashqari();
console.log(sanagich()); // 1
console.log(sanagich()); // 2
console.log(sanagich()); // 3
\`\`\`

\`ichki\` funksiya \`son\` o'zgaruvchisini "eslab qoldi"!

---

## Nima uchun foydali?

1. **Ma'lumotni yashirish** (private state)
2. **Funksiya fabrikasi** — sozlanadigan funksiyalar yaratish
3. **Holatni saqlash** — chaqiruvlar orasida

---

## Amaliy misol: Private counter

\`\`\`javascript
function counter() {
  let count = 0; // Tashqaridan ulab bo'lmaydi!
  
  return {
    increment: () => ++count,
    decrement: () => --count,
    getCount: () => count
  };
}

let c = counter();
c.increment();
c.increment();
console.log(c.getCount()); // 2
// console.log(count); // ❌ Xato! Yashirin
\`\`\`

---

## Xulosa

- Closure — funksiya tashqi scope ni "eslab qoladi"
- Private ma'lumot yaratish va holatni saqlash uchun ishlatiladi
- JavaScript ning eng kuchli tushunchalaridan biri`,
      codeExamples: [
        {
          title: "Closure asoslari",
          code: `// Oddiy closure
function salomlashYaratuvchi(salom) {
  return function(ism) {
    return salom + ", " + ism + "!";
  };
}

const uzbekSalom = salomlashYaratuvchi("Assalomu alaykum");
const inglizSalom = salomlashYaratuvchi("Hello");

console.log(uzbekSalom("Ali"));   // "Assalomu alaykum, Ali!"
console.log(inglizSalom("John")); // "Hello, John!"

// Har bir closure o'z muhitini eslab qoladi
function kopaytirgich(x) {
  return (y) => x * y;
}
const ikki = kopaytirgich(2);
const besh = kopaytirgich(5);
console.log(ikki(3)); // 6
console.log(besh(3)); // 15`
        },
        {
          title: "Amaliy closure: private state",
          code: `// Bank hisobi (balansni yashirish)
function bankHisobi(boshlangich) {
  let balans = boshlangich;

  return {
    kiritish(summa) {
      balans += summa;
      return "Kiritildi: " + summa + ". Balans: " + balans;
    },
    yechish(summa) {
      if (summa > balans) return "Mablag' yetarli emas!";
      balans -= summa;
      return "Yechildi: " + summa + ". Balans: " + balans;
    },
    balansKorsat() {
      return "Balans: " + balans;
    }
  };
}

let hisob = bankHisobi(10000);
console.log(hisob.kiritish(5000));  // Balans: 15000
console.log(hisob.yechish(3000));   // Balans: 12000
console.log(hisob.balansKorsat());  // Balans: 12000`
        }
      ],
      orderIndex: 2,
      isPublic: true,
      moduleId: mod.id,
    },
  });

  await prisma.quiz.create({ data: { title: "Closures — Viktorina", lessonId: L2.id, questions: { create: [
    { text: "Closure nima?", orderIndex: 1, options: { create: [
      { text: "Funksiya tashqi scope ni eslab qolishi", isCorrect: true },
      { text: "Funksiyani yopish", isCorrect: false },
      { text: "Siklni to'xtatish", isCorrect: false },
      { text: "Obyektni qulflash", isCorrect: false },
    ]}},
    { text: "function f(){let x=0; return ()=>++x;} let g=f(); g(); g(); — natija?", orderIndex: 2, options: { create: [
      { text: "2", isCorrect: true },
      { text: "1", isCorrect: false },
      { text: "0", isCorrect: false },
      { text: "undefined", isCorrect: false },
    ]}},
    { text: "Closure nima uchun foydali?", orderIndex: 3, options: { create: [
      { text: "Private state (yashirin ma'lumot) yaratish uchun", isCorrect: true },
      { text: "Dastur tezligini oshirish uchun", isCorrect: false },
      { text: "Xotirani tejash uchun", isCorrect: false },
      { text: "Faqat class o'rniga", isCorrect: false },
    ]}},
    { text: "Closure tashqi o'zgaruvchini o'zgartira oladi mi?", orderIndex: 4, options: { create: [
      { text: "Ha", isCorrect: true },
      { text: "Yo'q, faqat o'qiy oladi", isCorrect: false },
      { text: "Faqat const bo'lmasa", isCorrect: false },
      { text: "Faqat global bo'lsa", isCorrect: false },
    ]}},
    { text: "let f = ((x) => () => x)(5); f() natijasi?", orderIndex: 5, options: { create: [
      { text: "5", isCorrect: true },
      { text: "undefined", isCorrect: false },
      { text: "Xato", isCorrect: false },
      { text: "0", isCorrect: false },
    ]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Counter closure",
    description: "## Topshiriq\n\n`yaratCounter` funksiyasini yozing. U boshlang'ich qiymat qabul qilsin va obyekt qaytarsin: `increment()`, `decrement()`, `value()` metodlari bilan.\n\n### Misollar:\n```javascript\nlet c = yaratCounter(10);\nc.increment()  // 11\nc.increment()  // 12\nc.decrement()  // 11\nc.value()      // 11\n```",
    starterCode: "function yaratCounter(boshlangich) {\n  // Closure ishlatib counter yarating\n  \n}",
    hint: "let count = boshlangich; return { increment() { return ++count; }, decrement() { return --count; }, value() { return count; } };",
    lessonId: L2.id,
    testCases: { create: [
      { input: "let c = yaratCounter(10); c.increment()", expectedOutput: "11", orderIndex: 1 },
      { input: "let c = yaratCounter(0); c.increment(); c.increment(); c.value()", expectedOutput: "2", orderIndex: 2 },
      { input: "let c = yaratCounter(5); c.decrement()", expectedOutput: "4", orderIndex: 3 },
    ]},
  }});
