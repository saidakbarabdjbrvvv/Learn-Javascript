/**
 * Progress tracking utility functions
 * Module completion hisoblash va guest progress merge logikasi
 * Validates: Requirements 5.6, 5.7, 5.9
 */

import { ProgressUpdate } from "@/types/progress";

/**
 * Modul tugallash foizini hisoblaydi.
 * Formula: round((completed / total) * 100)
 * Agar total = 0 bo'lsa, 0 qaytaradi (Requirement 5.7)
 *
 * @param completed - Tugallangan darslar soni
 * @param total - Moduldagi umumiy darslar soni
 * @returns 0 dan 100 gacha bo'lgan butun son (foiz)
 */
export function calculateModuleCompletion(
  completed: number,
  total: number
): number {
  if (total === 0) {
    return 0;
  }

  const rawPercentage = (completed / total) * 100;
  const rounded = Math.round(rawPercentage);

  // 0-100 oraliqda clamp qilish
  return Math.max(0, Math.min(100, rounded));
}

/**
 * Guest progress ni persisted progress bilan birlashtiradi (merge).
 * Strategiya: union of completed items — har ikkala manbadagi har qanday
 * "completed" element natijada ham "completed" bo'ladi (Requirement 5.9).
 *
 * @param sessionProgress - Guest sessiyasidagi progress yangilanishlari
 * @param persistedProgress - Serverda saqlangan progress yangilanishlari
 * @returns Birlashtirilgan progress yangilanishlari (union)
 */
export function mergeGuestProgress(
  sessionProgress: ProgressUpdate[],
  persistedProgress: ProgressUpdate[]
): ProgressUpdate[] {
  // Map kaliti: type + entityId kombinatsiyasi
  const mergedMap = new Map<string, ProgressUpdate>();

  // Avval persisted progress ni qo'shamiz
  for (const item of persistedProgress) {
    const key = `${item.type}:${item.entityId}`;
    mergedMap.set(key, item);
  }

  // Session progress ni birlashtirish — completed/passed statusni saqlash
  for (const item of sessionProgress) {
    const key = `${item.type}:${item.entityId}`;
    const existing = mergedMap.get(key);

    if (!existing) {
      // Yangi element — qo'shamiz
      mergedMap.set(key, item);
    } else {
      // Mavjud element — completed statusni saqlash (union: either source)
      // Agar ikkalasi ham completed/passed bo'lsa, eng yangi timestamp olinadi
      // Agar biri completed bo'lsa, completed saqlanadi
      if (
        item.status === "completed" ||
        item.status === "passed"
      ) {
        // Session da completed — yangi timestamp bilan yangilash
        const latestTimestamp =
          new Date(item.timestamp) > new Date(existing.timestamp)
            ? item.timestamp
            : existing.timestamp;

        mergedMap.set(key, {
          ...item,
          timestamp: latestTimestamp,
          // Agar quiz bo'lsa, eng yuqori scoreni saqlash
          score:
            item.score !== undefined && existing.score !== undefined
              ? Math.max(item.score, existing.score)
              : item.score ?? existing.score,
        });
      }
      // Agar session da completed emas, lekin persisted da completed — persisted qoladi (already set)
    }
  }

  return Array.from(mergedMap.values());
}
