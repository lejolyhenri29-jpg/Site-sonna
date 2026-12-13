/**
 * Choix des messages de rappel et des jours où envoyer une notification.
 * Les textes eux-mêmes sont dans les fichiers de traduction (i18n),
 * sous les clés `reminders.daily.0` à `reminders.daily.14`.
 */
import { addDays, type DayKey } from './dates';

export const DAILY_MESSAGE_COUNT = 15;
const NO_REPEAT_WINDOW = 3;

/** Index d'un message au hasard, différent des 3 derniers envoyés. */
export function pickMessageIndex(recent: number[], random: () => number = Math.random): number {
  const blocked = new Set(recent.slice(-NO_REPEAT_WINDOW));
  const allowed = Array.from({ length: DAILY_MESSAGE_COUNT }, (_, i) => i).filter((i) => !blocked.has(i));
  return allowed[Math.floor(random() * allowed.length)];
}

/**
 * Jours pour lesquels programmer le rappel quotidien.
 * On programme les `days` prochains jours, en sautant aujourd'hui si
 * l'objectif est déjà atteint ou si l'heure du rappel est passée.
 * (Max 1 notification par jour : le rappel de révision la remplace.)
 */
export function reminderDays(opts: { today: DayKey; goalReachedToday: boolean; reminderPassed: boolean; days?: number }): DayKey[] {
  const { today, goalReachedToday, reminderPassed, days = 7 } = opts;
  const startOffset = goalReachedToday || reminderPassed ? 1 : 0;
  return Array.from({ length: days }, (_, i) => addDays(today, startOffset + i));
}

/** Date du rappel de fin d'essai : 2 jours avant l'expiration, si encore dans le futur. */
export function trialReminderDate(expiration: Date, now: Date = new Date()): Date | null {
  const date = new Date(expiration.getTime() - 2 * 86_400_000);
  return date.getTime() > now.getTime() ? date : null;
}
