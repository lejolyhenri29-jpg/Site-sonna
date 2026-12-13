/**
 * Répétition espacée (boîtes de Leitner).
 *
 * Chaque quiz d'une leçon terminée devient une « notion » à revoir.
 * - Bonne réponse : la notion monte d'une boîte, donc revient plus tard.
 * - Mauvaise réponse : retour en boîte 1 (revue le lendemain).
 * - Réussie en boîte 6 : la notion est « maîtrisée ».
 *
 * Intervalles 1, 3, 7, 16, 35, 90 jours : espacement croissant, conforme aux
 * résultats sur l'effet d'espacement (Cepeda et al., 2006) et l'effet de test
 * (Roediger & Karpicke, 2006). Toutes les fonctions sont pures et testées.
 */
import { addDays, diffDays, type DayKey } from './dates';

export const INTERVALS = [1, 3, 7, 16, 35, 90] as const;
export const MAX_BOX = INTERVALS.length;
/** Une notion maîtrisée est quand même reproposée de temps en temps. */
export const MASTERED_RECHECK_DAYS = 180;
export const DAILY_REVIEW_LIMIT = 10;

export type SrsItem = {
  /** `${lessonId}:${cardId}` */
  id: string;
  lessonId: string;
  cardId: string;
  /** 1 à 6 ; 7 = maîtrisée */
  box: number;
  due: DayKey;
  lapses: number;
  reviews: number;
  lastReviewed?: DayKey;
};

export const itemId = (lessonId: string, cardId: string) => `${lessonId}:${cardId}`;

export function createItem(lessonId: string, cardId: string, today: DayKey): SrsItem {
  return { id: itemId(lessonId, cardId), lessonId, cardId, box: 1, due: addDays(today, INTERVALS[0]), lapses: 0, reviews: 0 };
}

export function isMastered(item: SrsItem): boolean {
  return item.box > MAX_BOX;
}

/** Applique le résultat d'une révision et renvoie la notion mise à jour. */
export function reviewItem(item: SrsItem, correct: boolean, today: DayKey): SrsItem {
  const base = { ...item, reviews: item.reviews + 1, lastReviewed: today };
  if (!correct) {
    return { ...base, box: 1, due: addDays(today, INTERVALS[0]), lapses: item.lapses + 1 };
  }
  const box = Math.min(item.box + 1, MAX_BOX + 1);
  const interval = box > MAX_BOX ? MASTERED_RECHECK_DAYS : INTERVALS[box - 1];
  return { ...base, box, due: addDays(today, interval) };
}

/**
 * Notions à revoir aujourd'hui : les plus en retard d'abord, puis les plus
 * fragiles (petite boîte), limitées à `limit`.
 */
export function dueItems(items: SrsItem[], today: DayKey, limit = DAILY_REVIEW_LIMIT): SrsItem[] {
  return items
    .filter((i) => diffDays(i.due, today) >= 0)
    .sort((a, b) => a.due.localeCompare(b.due) || a.box - b.box || a.id.localeCompare(b.id))
    .slice(0, limit);
}

export function countDue(items: SrsItem[], today: DayKey): number {
  return items.filter((i) => diffDays(i.due, today) >= 0).length;
}

/** Nombre de notions prévues pour chacun des `days` prochains jours (aujourd'hui inclus). */
export function forecast(items: SrsItem[], today: DayKey, days = 7): { day: DayKey; count: number }[] {
  const result = Array.from({ length: days }, (_, i) => ({ day: addDays(today, i), count: 0 }));
  for (const item of items) {
    const offset = Math.max(0, diffDays(today, item.due));
    if (offset < days) result[offset].count += 1;
  }
  return result;
}

/** Mélange déterministe (pour des tests reproductibles) ou aléatoire. */
export function shuffle<T>(list: readonly T[], random: () => number = Math.random): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
