/**
 * Règles de gamification : XP, niveaux, série de jours, gels de série, badges.
 * Fonctions pures, sans accès au stockage, donc faciles à tester.
 */
import { addDays, diffDays, type DayKey } from './dates';

export const XP = {
  card: 1,
  quizFirstTry: 5,
  quizRetry: 2,
  lessonBonus: 10,
  review: 3,
  action: 5,
} as const;

// ---------- Niveaux ----------

/** XP cumulés nécessaires pour ATTEINDRE le niveau `level` (niveau 1 = 0). */
export function xpForLevel(level: number): number {
  // Passer du niveau n au niveau n+1 coûte 50 × n XP.
  return 25 * level * (level - 1);
}

export function levelInfo(totalXp: number): { level: number; current: number; needed: number; progress: number } {
  let level = 1;
  while (xpForLevel(level + 1) <= totalXp) level += 1;
  const start = xpForLevel(level);
  const needed = xpForLevel(level + 1) - start;
  const current = totalXp - start;
  return { level, current, needed, progress: current / needed };
}

// ---------- Objectif quotidien ----------

export type DailyMinutes = 5 | 10 | 15;

export function dailyGoalXp(minutes: DailyMinutes): number {
  return minutes * 6;
}

// ---------- Série de jours ----------

export const MAX_FREEZES = 2;
export const FREEZE_EVERY_DAYS = 7;

export type Streak = {
  current: number;
  best: number;
  lastActiveDay: DayKey | null;
  freezes: number;
  /** Jours sauvés par un gel (pour les afficher dans le calendrier). */
  frozenDays: DayKey[];
};

export const EMPTY_STREAK: Streak = { current: 0, best: 0, lastActiveDay: null, freezes: 0, frozenDays: [] };

export type StreakEvent = 'same-day' | 'started' | 'extended' | 'saved-by-freeze' | 'reset';

/**
 * Enregistre une activité (leçon ou révision) le jour `today`.
 * Les gels couvrent automatiquement les jours manqués s'il y en a assez.
 */
export function registerActivity(streak: Streak, today: DayKey): { streak: Streak; event: StreakEvent; earnedFreeze: boolean } {
  if (streak.lastActiveDay === today) return { streak, event: 'same-day', earnedFreeze: false };

  let current: number;
  let freezes = streak.freezes;
  let frozenDays = streak.frozenDays;
  let event: StreakEvent;

  if (!streak.lastActiveDay || streak.current === 0) {
    current = 1;
    event = 'started';
  } else {
    const gap = diffDays(streak.lastActiveDay, today);
    const missed = gap - 1;
    if (gap <= 0) {
      // Horloge remise en arrière : on ne touche à rien.
      return { streak, event: 'same-day', earnedFreeze: false };
    } else if (missed === 0) {
      current = streak.current + 1;
      event = 'extended';
    } else if (missed <= freezes) {
      freezes -= missed;
      frozenDays = [...frozenDays, ...Array.from({ length: missed }, (_, i) => addDays(streak.lastActiveDay!, i + 1))];
      current = streak.current + 1;
      event = 'saved-by-freeze';
    } else {
      current = 1;
      event = 'reset';
    }
  }

  let earnedFreeze = false;
  if (current % FREEZE_EVERY_DAYS === 0 && freezes < MAX_FREEZES) {
    freezes += 1;
    earnedFreeze = true;
  }

  return {
    streak: {
      current,
      best: Math.max(streak.best, current),
      lastActiveDay: today,
      freezes,
      frozenDays: frozenDays.slice(-60),
    },
    event,
    earnedFreeze,
  };
}

/**
 * Série à AFFICHER aujourd'hui : elle reste visible tant qu'elle peut encore
 * être prolongée (activité hier, ou jours manqués couverts par les gels).
 */
export function visibleStreak(streak: Streak, today: DayKey): number {
  if (!streak.lastActiveDay) return 0;
  const missed = diffDays(streak.lastActiveDay, today) - 1;
  if (missed <= 0) return streak.current;
  return missed <= streak.freezes ? streak.current : 0;
}

/** La série est-elle déjà validée aujourd'hui ? */
export function isActiveToday(streak: Streak, today: DayKey): boolean {
  return streak.lastActiveDay === today;
}

// ---------- Badges ----------

export type BadgeStats = {
  lessonsCompleted: number;
  bestStreak: number;
  pathsCompleted: number;
  masteredNotions: number;
  perfectLessons: number;
  distinctPathsStarted: number;
  actionsDone: number;
  /** Heure locale (0-23) de la leçon qui vient d'être terminée, si applicable. */
  lessonHour?: number;
};

export const BADGES = [
  { id: 'first-lesson', icon: '🌱', test: (s: BadgeStats) => s.lessonsCompleted >= 1 },
  { id: 'streak-3', icon: '🔥', test: (s: BadgeStats) => s.bestStreak >= 3 },
  { id: 'streak-7', icon: '⚡', test: (s: BadgeStats) => s.bestStreak >= 7 },
  { id: 'streak-30', icon: '🌙', test: (s: BadgeStats) => s.bestStreak >= 30 },
  { id: 'streak-100', icon: '💎', test: (s: BadgeStats) => s.bestStreak >= 100 },
  { id: 'path-done', icon: '🏁', test: (s: BadgeStats) => s.pathsCompleted >= 1 },
  { id: 'mastered-50', icon: '🧠', test: (s: BadgeStats) => s.masteredNotions >= 50 },
  { id: 'perfect', icon: '🎯', test: (s: BadgeStats) => s.perfectLessons >= 1 },
  { id: 'curious', icon: '🧭', test: (s: BadgeStats) => s.distinctPathsStarted >= 3 },
  { id: 'use-it-10', icon: '🛠️', test: (s: BadgeStats) => s.actionsDone >= 10 },
  { id: 'early-bird', icon: '🌅', test: (s: BadgeStats) => s.lessonHour !== undefined && s.lessonHour < 8 },
  { id: 'night-owl', icon: '🦉', test: (s: BadgeStats) => s.lessonHour !== undefined && s.lessonHour >= 22 },
] as const;

export type BadgeId = (typeof BADGES)[number]['id'];

/** Badges nouvellement gagnés (ceux déjà obtenus ne sont pas renvoyés). */
export function newBadges(stats: BadgeStats, owned: Partial<Record<string, string>>): BadgeId[] {
  return BADGES.filter((b) => !owned[b.id] && b.test(stats)).map((b) => b.id);
}
