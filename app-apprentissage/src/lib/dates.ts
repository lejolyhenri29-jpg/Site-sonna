/**
 * Petits outils de dates basés sur des « clés de jour » locales (AAAA-MM-JJ).
 *
 * On raisonne en jours calendaires de l'utilisateur (heure locale), pas en
 * heures : une série de jours se juge au jour près, peu importe l'heure.
 */
export type DayKey = string;

const pad = (n: number) => String(n).padStart(2, '0');

/** Clé du jour local d'une date. */
export function dayKey(date: Date = new Date()): DayKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Date locale à midi (évite les pièges des changements d'heure). */
export function fromDayKey(key: DayKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function addDays(key: DayKey, days: number): DayKey {
  const date = fromDayKey(key);
  date.setDate(date.getDate() + days);
  return dayKey(date);
}

/** Nombre de jours de `from` à `to` (positif si `to` est après). */
export function diffDays(from: DayKey, to: DayKey): number {
  const ms = fromDayKey(to).getTime() - fromDayKey(from).getTime();
  return Math.round(ms / 86_400_000);
}

export function isValidDayKey(key: unknown): key is DayKey {
  return typeof key === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(key);
}
