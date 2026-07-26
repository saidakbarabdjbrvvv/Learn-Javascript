import { PrismaClient } from "@prisma/client";

export async function seedModule4(prisma: PrismaClient) {
  const mod = await prisma.module.create({
    data: { title: "Funksiyalar (Functions)", description: "Kodni qayta ishlatish san'ati — funksiyalar dasturlashning yuragi.", orderIndex: 4 },
  });

  // DARS 4.1
  const L1 = await prisma.lesson.create({ data: {
    slug: "function-declaration", title: "Funksiya yaratish", moduleId: mod.id, orderIndex: 1, isPublic: true,
    content: `# Funksiya yaratish\n\nTasavvur qiling: siz oshpaz ko'rsatmasini (retsept) yozib qo'yasiz. Keyin xohlagan payt o'sha taomni tayyorlaysiz — retseptni qayta yozmasdan. Funksiya ham xuddi shunday — kodni bir marta yozasiz, keyin xohlagan joyda chaqirasiz.\n\n---\n\n## Sintaksis\n\n\`\`\`javascript\nfunction funksiyaNomi(parametrlar) {\n  // kod\n  return natija;\n}\n\`\`\`\n\n---\n\n## Misol\n\n\`\`\`javascript\nfunction salomlash(ism) {\n  return "Salom, " + ism + "!";\n}\n\nconsole.log(salomlash("Ali")); // "Salom, Ali!"\n\`\`\`\n\n---\n\n## Nima uchun funksiya kerak?\n\n1. **Kodni takrorlamaslik** — DRY (Don't Repeat Yourself)\n2. **Tushunarliroq kod** — nomidan nima qilishi bilinadi\n3. **Oson tuzatish** — bir joyda o'zgartirsangiz, hamma joyda ishlaydi\n\n---\n\n## Xulosa\n\nFunksiya — qayta ishlatiladigan kod bloki. Uni yarating, nom bering va kerak bo'lganda chaqiring!`,
    codeExamples: [
      { title: "Funksiya yaratish va chaqirish", code: `// Funksiya yaratish\nfunction kvadrat(son) {\n  return son * son;\n}\n\n// Chaqirish\nconsole.log(kvadrat(5));  // 25\nconsole.log(kvadrat(3));  // 9\n\n// Salomlashish\nfunction salom(ism) {\n  return "Assalomu alaykum, " + ism + "!";\n}\nconsole.log(salom("Sardor"));` },
      { title: "Bir nechta parametr", code: `// Ikki son yig'indisi\nfunction qoshish(a, b) {\n  return a + b;\n}\nconsole.log(qoshish(3, 5)); // 8\n\n// To'rtburchak yuzi\nfunction yuz(en, boy) {\n  return en * boy;\n}\nconsole.log(yuz(4, 6)); // 24\nconsole.log(yuz(10, 3)); // 30` }
    ],
  }});

  await prisma.quiz.create({ data: { title: "Funksiya yaratish — Viktorina", lessonId: L1.id, questions: { create: [
    { text: "Funksiya nima uchun kerak?", orderIndex: 1, options: { create: [{ text: "Kodni qayta ishlatish uchun", isCorrect: true },{ text: "Dasturni sekinlashtirish", isCorrect: false },{ text: "Faqat sonlar bilan ishlash", isCorrect: false },{ text: "O'zgaruvchi yaratish", isCorrect: false }]}},
    { text: "function salom() {} — bu nima?", orderIndex: 2, options: { create: [{ text: "Funksiya e'lon qilish", isCorrect: true },{ text: "O'zgaruvchi", isCorrect: false },{ text: "Sikl", isCorrect: false },{ text: "Shart", isCorrect: false }]}},
    { text: "Funksiyani ishlatish uchun nima qilish kerak?", orderIndex: 3, options: { create: [{ text: "Chaqirish: funksiyaNomi()", isCorrect: true },{ text: "Import qilish", isCorrect: false },{ text: "Hech narsa, o'zi ishlaydi", isCorrect: false },{ text: "let bilan saqlash", isCorrect: false }]}},
    { text: "return nima qiladi?", orderIndex: 4, options: { create: [{ text: "Natijani qaytaradi va funksiyani tugatadi", isCorrect: true },{ text: "Konsolga chiqaradi", isCorrect: false },{ text: "Xato beradi", isCorrect: false },{ text: "Siklni to'xtatadi", isCorrect: false }]}},
    { text: "function f(){} — qavslar ichida nima yoziladi?", orderIndex: 5, options: { create: [{ text: "Parametrlar (kirish ma'lumotlari)", isCorrect: true },{ text: "Return qiymati", isCorrect: false },{ text: "Funksiya nomi", isCorrect: false },{ text: "Shart", isCorrect: false }]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Doira yuzi", lessonId: L1.id,
    description: "## Topshiriq\n\n`doiraYuzi` funksiyasini yozing. U radius qabul qilib, doira yuzini qaytarsin.\n\n**Formula:** yuz = π × r²\n\nπ uchun 3.14 ishlating. Natijani yaxlitlamang.\n\n### Misollar:\n```javascript\ndoiraYuzi(5)  // 78.5\ndoiraYuzi(10) // 314\ndoiraYuzi(1)  // 3.14\n```",
    starterCode: "function doiraYuzi(radius) {\n  // 3.14 * radius * radius\n  \n}",
    hint: "return 3.14 * radius * radius;",
    testCases: { create: [
      { input: "doiraYuzi(5)", expectedOutput: "78.5", orderIndex: 1 },
      { input: "doiraYuzi(10)", expectedOutput: "314", orderIndex: 2 },
      { input: "doiraYuzi(1)", expectedOutput: "3.14", orderIndex: 3 },
    ]},
  }});

  // DARS 4.2
  const L2 = await prisma.lesson.create({ data: {
    slug: "arrow-functions", title: "Arrow funksiyalar", moduleId: mod.id, orderIndex: 2, isPublic: true,
    content: `# Arrow funksiyalar\n\nOddiy funksiyani yozish biroz uzoq. Arrow funksiya — xuddi SMS xabardek, qisqa va lo'nda.\n\n---\n\n## Oddiy vs Arrow\n\n\`\`\`javascript\n// Oddiy\nfunction kvadrat(x) {\n  return x * x;\n}\n\n// Arrow\nconst kvadrat = (x) => x * x;\n\`\`\`\n\nIkkalasi ham bir xil natija beradi!\n\n---\n\n## Sintaksis variantlari\n\n\`\`\`javascript\n// Bitta parametr — qavslar ixtiyoriy\nconst ikkiga = x => x * 2;\n\n// Ko'p parametr — qavslar kerak\nconst qosh = (a, b) => a + b;\n\n// Ko'p qatorli — {} va return kerak\nconst salom = (ism) => {\n  const xabar = "Salom, " + ism;\n  return xabar;\n};\n\`\`\`\n\n---\n\n## Xulosa\n\nArrow funksiya — qisqa, toza va zamonaviy. Bir qatorli hisoblashlar uchun juda qulay!`,
    codeExamples: [
      { title: "Arrow funksiya misollari", code: `// Bitta qatorda\nconst kvadrat = x => x * x;\nconsole.log(kvadrat(4)); // 16\n\nconst qosh = (a, b) => a + b;\nconsole.log(qosh(3, 7)); // 10\n\n// Ko'p qator\nconst salom = (ism) => {\n  return "Salom, " + ism + "!";\n};\nconsole.log(salom("Ali")); // "Salom, Ali!"` },
      { title: "Massivda ishlatish", code: `const sonlar = [1, 2, 3, 4, 5];\n\n// map bilan\nconst ikkiHissa = sonlar.map(x => x * 2);\nconsole.log(ikkiHissa); // [2, 4, 6, 8, 10]\n\n// filter bilan\nconst kattalar = sonlar.filter(x => x > 3);\nconsole.log(kattalar); // [4, 5]` }
    ],
  }});

  await prisma.quiz.create({ data: { title: "Arrow funksiyalar — Viktorina", lessonId: L2.id, questions: { create: [
    { text: "const f = x => x*2 — bu nima?", orderIndex: 1, options: { create: [{ text: "Arrow funksiya", isCorrect: true },{ text: "O'zgaruvchi", isCorrect: false },{ text: "Sikl", isCorrect: false },{ text: "Shart", isCorrect: false }]}},
    { text: "Arrow da bitta parametr bo'lsa qavs kerakmi?", orderIndex: 2, options: { create: [{ text: "Yo'q, ixtiyoriy", isCorrect: true },{ text: "Ha, albatta", isCorrect: false },{ text: "Xato beradi", isCorrect: false },{ text: "Faqat stringda", isCorrect: false }]}},
    { text: "const f = (a,b) => { return a+b; } — {} kerakmi?", orderIndex: 3, options: { create: [{ text: "Ko'p qator bo'lsa kerak, bitta qatorda kerak emas", isCorrect: true },{ text: "Har doim kerak", isCorrect: false },{ text: "Hech qachon kerak emas", isCorrect: false },{ text: "Faqat number da", isCorrect: false }]}},
    { text: "Arrow va oddiy funksiyaning natijasi farqlanadimi?", orderIndex: 4, options: { create: [{ text: "Yo'q, bir xil natija", isCorrect: true },{ text: "Arrow tezroq", isCorrect: false },{ text: "Oddiy yaxshiroq", isCorrect: false },{ text: "Har doim farq qiladi", isCorrect: false }]}},
    { text: "const f = () => 42 — bu nima qaytaradi?", orderIndex: 5, options: { create: [{ text: "42", isCorrect: true },{ text: "undefined", isCorrect: false },{ text: "Xato", isCorrect: false },{ text: "'42'", isCorrect: false }]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Arrow bilan filtr", lessonId: L2.id,
    description: "## Topshiriq\n\n`musbatlar` funksiyasini yozing. U sonlar massivini qabul qilib, faqat musbat sonlarni qaytarsin (arrow + filter ishlatib).\n\n### Misollar:\n```javascript\nmusbatlar([1, -2, 3, -4, 5])  // [1, 3, 5]\nmusbatlar([-1, -2, -3])       // []\nmusbatlar([10, 20, 30])       // [10, 20, 30]\n```",
    starterCode: "function musbatlar(sonlar) {\n  // filter va arrow ishlating\n  \n}",
    hint: "return sonlar.filter(x => x > 0);",
    testCases: { create: [
      { input: "musbatlar([1, -2, 3, -4, 5])", expectedOutput: "1,3,5", orderIndex: 1 },
      { input: "musbatlar([-1, -2, -3])", expectedOutput: "", orderIndex: 2 },
      { input: "musbatlar([10, 20, 30])", expectedOutput: "10,20,30", orderIndex: 3 },
    ]},
  }});

  // DARS 4.3
  const L3 = await prisma.lesson.create({ data: {
    slug: "scope", title: "Scope (Ko'rinish sohasi)", moduleId: mod.id, orderIndex: 3, isPublic: true,
    content: `# Scope (Ko'rinish sohasi)\n\nTasavvur qiling: xonangizdagi narsalar faqat shu xonada ko'rinadi. Boshqa xonaga kirsangiz — boshqa narsalar. Dasturlashda ham xuddi shunday — o'zgaruvchilar faqat o'z "xonasi" (scope) ichida ko'rinadi.\n\n---\n\n## Global scope\n\nFunksiya tashqarisida yaratilgan — hamma joyda ko'rinadi:\n\n\`\`\`javascript\nlet ism = "Ali"; // global\n\nfunction salom() {\n  console.log(ism); // ko'radi!\n}\n\`\`\`\n\n---\n\n## Local scope\n\nFunksiya ichida yaratilgan — faqat shu funksiyada ko'rinadi:\n\n\`\`\`javascript\nfunction salom() {\n  let xabar = "Salom!"; // local\n  console.log(xabar);\n}\n// console.log(xabar); // ❌ XATO! Tashqarida ko'rinmaydi\n\`\`\`\n\n---\n\n## Block scope (let/const)\n\n\`{}\` ichida yaratilgan let/const faqat shu blokda ishlaydi:\n\n\`\`\`javascript\nif (true) {\n  let ichki = "faqat shu yerda";\n}\n// console.log(ichki); // ❌ XATO!\n\`\`\`\n\n---\n\n## Xulosa\n\n- Global — hamma joyda ko'rinadi\n- Local — faqat funksiya ichida\n- Block — faqat {} ichida (let/const)`,
    codeExamples: [
      { title: "Scope misollari", code: `let global = "Hamma ko'radi";\n\nfunction test() {\n  let local = "Faqat shu yerda";\n  console.log(global); // ✅ ko'radi\n  console.log(local);  // ✅ ko'radi\n}\n\ntest();\nconsole.log(global); // ✅ ko'radi\n// console.log(local); // ❌ XATO!` },
      { title: "Block scope", code: `// let — block scope\nfor (let i = 0; i < 3; i++) {\n  console.log(i); // 0, 1, 2\n}\n// console.log(i); // ❌ XATO!\n\n// Ichma-ich funksiyalar\nfunction tashqi() {\n  let x = 10;\n  function ichki() {\n    console.log(x); // 10 — tashqi ni ko'radi!\n  }\n  ichki();\n}\ntashqi();` }
    ],
  }});

  await prisma.quiz.create({ data: { title: "Scope — Viktorina", lessonId: L3.id, questions: { create: [
    { text: "Global o'zgaruvchi qayerda ko'rinadi?", orderIndex: 1, options: { create: [{ text: "Hamma joyda", isCorrect: true },{ text: "Faqat funksiyada", isCorrect: false },{ text: "Faqat if ichida", isCorrect: false },{ text: "Faqat siklda", isCorrect: false }]}},
    { text: "Funksiya ichida let bilan yaratilgan o'zgaruvchi tashqarida ko'rinadimi?", orderIndex: 2, options: { create: [{ text: "Ha", isCorrect: false },{ text: "Yo'q", isCorrect: true },{ text: "Ba'zan", isCorrect: false },{ text: "Faqat const", isCorrect: false }]}},
    { text: "let va var ning scope farqi?", orderIndex: 3, options: { create: [{ text: "let — block, var — function scope", isCorrect: true },{ text: "Farqi yo'q", isCorrect: false },{ text: "var — block scope", isCorrect: false },{ text: "let tezroq", isCorrect: false }]}},
    { text: "Ichki funksiya tashqi o'zgaruvchini ko'radi mi?", orderIndex: 4, options: { create: [{ text: "Ha", isCorrect: true },{ text: "Yo'q", isCorrect: false },{ text: "Faqat global", isCorrect: false },{ text: "Xato beradi", isCorrect: false }]}},
    { text: "for (let i...) dan keyin i ga murojaat qilsa?", orderIndex: 5, options: { create: [{ text: "Ishlaydi", isCorrect: false },{ text: "Xato beradi (ko'rinmaydi)", isCorrect: true },{ text: "undefined", isCorrect: false },{ text: "0 qaytaradi", isCorrect: false }]}},
  ]}}});

  await prisma.challenge.create({ data: {
    title: "Hisoblagich yaratish", lessonId: L3.id,
    description: "## Topshiriq\n\n`hisoblagich` funksiyasini yozing. U chaqirilganda ichki hisobni 1 ga oshirib, yangi qiymatni qaytarsin (closure ishlatib).\n\n### Misollar:\n```javascript\nconst say = hisoblagich();\nsay() // 1\nsay() // 2\nsay() // 3\n```",
    starterCode: "function hisoblagich() {\n  // Ichki o'zgaruvchi va funksiya qaytaring\n  \n}",
    hint: "let count = 0; return function() { count++; return count; };",
    testCases: { create: [
      { input: "const s = hisoblagich(); s()", expectedOutput: "1", orderIndex: 1 },
      { input: "const s = hisoblagich(); s(); s()", expectedOutput: "2", orderIndex: 2 },
      { input: "const s = hisoblagich(); s(); s(); s()", expectedOutput: "3", orderIndex: 3 },
    ]},
  }});

  console.log("  ✅ Module 4: Funksiyalar — 3 dars");
}
