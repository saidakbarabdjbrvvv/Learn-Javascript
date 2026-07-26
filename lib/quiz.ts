/**
 * Quiz utility functions
 * Viktorina ball hisoblash va javob tekshirish funksiyalari
 */

/**
 * Quiz ballini hisoblaydi.
 * @param correctAnswers - To'g'ri javoblar soni
 * @param totalQuestions - Umumiy savollar soni
 * @returns 0 dan 100 gacha bo'lgan butun son (foiz)
 */
export function calculateQuizScore(
  correctAnswers: number,
  totalQuestions: number
): number {
  if (totalQuestions === 0) {
    return 0;
  }

  const rawScore = (correctAnswers / totalQuestions) * 100;
  const rounded = Math.round(rawScore);

  // 0-100 oraliqda clamp qilish
  return Math.max(0, Math.min(100, rounded));
}

/**
 * Javob to'g'ri yoki noto'g'ri ekanligini tekshiradi.
 * @param selectedOptionId - Foydalanuvchi tanlagan variant ID
 * @param correctOptionId - To'g'ri javob variant ID
 * @returns true agar javob to'g'ri bo'lsa
 */
export function isAnswerCorrect(
  selectedOptionId: string,
  correctOptionId: string
): boolean {
  return selectedOptionId === correctOptionId;
}
