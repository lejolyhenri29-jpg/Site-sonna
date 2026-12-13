/**
 * Données de progression (ce qui est sauvegardé et synchronisé) et fusion
 * entre deux appareils.
 *
 * La fusion ne perd jamais un progrès : on garde l'union des leçons faites,
 * la notion la plus récemment révisée, le meilleur score, etc.
 */
import type { DayKey } from './dates';
import { EMPTY_STREAK, type Streak } from './gamification';
import type { SrsItem } from './srs';

export type LessonRecord = { completedAt: string; bestScore: number; times: number; perfect: boolean };

export type ProgressData = {
  completed: Record<string, LessonRecord>;
  srs: Record<string, SrsItem>;
  xpTotal: number;
  xpByDay: Record<DayKey, number>;
  streak: Streak;
  badges: Record<string, string>;
  /** Leçons favorites */
  favorites: string[];
  /** « Utilise-le aujourd'hui » coché : leçon → date ISO */
  actions: Record<string, string>;
  updatedAt: string;
};

export const EMPTY_PROGRESS: ProgressData = {
  completed: {},
  srs: {},
  xpTotal: 0,
  xpByDay: {},
  streak: EMPTY_STREAK,
  badges: {},
  favorites: [],
  actions: {},
  updatedAt: new Date(0).toISOString(),
};

const earliest = (a: string, b: string) => (a < b ? a : b);

function mergeRecords<T>(a: Record<string, T>, b: Record<string, T>, pick: (x: T, y: T) => T): Record<string, T> {
  const out: Record<string, T> = { ...a };
  for (const [key, value] of Object.entries(b)) {
    out[key] = key in out ? pick(out[key], value) : value;
  }
  return out;
}

export function mergeProgress(local: ProgressData, remote: ProgressData): ProgressData {
  const completed = mergeRecords(local.completed, remote.completed, (x, y) => ({
    completedAt: earliest(x.completedAt, y.completedAt),
    bestScore: Math.max(x.bestScore, y.bestScore),
    times: Math.max(x.times, y.times),
    perfect: x.perfect || y.perfect,
  }));

  const srs = mergeRecords(local.srs, remote.srs, (x, y) => {
    if (x.reviews !== y.reviews) return x.reviews > y.reviews ? x : y;
    return (x.lastReviewed ?? '') >= (y.lastReviewed ?? '') ? x : y;
  });

  const xpByDay = mergeRecords(local.xpByDay, remote.xpByDay, Math.max);
  const xpFromDays = Object.values(xpByDay).reduce((sum, v) => sum + v, 0);

  const a = local.streak;
  const b = remote.streak;
  const newer = (a.lastActiveDay ?? '') === (b.lastActiveDay ?? '') ? (a.current >= b.current ? a : b) : (a.lastActiveDay ?? '') > (b.lastActiveDay ?? '') ? a : b;
  const streak: Streak = {
    ...newer,
    best: Math.max(a.best, b.best),
    frozenDays: Array.from(new Set([...a.frozenDays, ...b.frozenDays])).sort().slice(-60),
  };

  return {
    completed,
    srs,
    xpTotal: Math.max(local.xpTotal, remote.xpTotal, xpFromDays),
    xpByDay,
    streak,
    badges: mergeRecords(local.badges, remote.badges, earliest),
    favorites: Array.from(new Set([...local.favorites, ...remote.favorites])),
    actions: mergeRecords(local.actions, remote.actions, earliest),
    updatedAt: new Date().toISOString(),
  };
}
