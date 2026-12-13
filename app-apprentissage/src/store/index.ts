/**
 * État global de l'app (zustand), sauvegardé automatiquement sur le téléphone.
 *
 * Toute la logique « métier » (XP, séries, révisions…) vit dans src/lib/ en
 * fonctions pures ; ce fichier se contente de les appeler et de stocker le résultat.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { getLesson, getPaths, type GoalId, type Path } from '@/content';
import type { LanguageSetting } from '@/i18n';
import { dayKey, type DayKey } from '@/lib/dates';
import {
  dailyGoalXp,
  levelInfo,
  newBadges,
  registerActivity,
  XP,
  type BadgeId,
  type BadgeStats,
  type DailyMinutes,
  type StreakEvent,
} from '@/lib/gamification';
import { pathProgress, pickDailyLesson, rankPaths } from '@/lib/plan';
import { EMPTY_PROGRESS, mergeProgress, type ProgressData } from '@/lib/progress';
import { createItem, isMastered, itemId, reviewItem } from '@/lib/srs';

export type Profile = {
  goals: GoalId[];
  interests: string[];
  dailyMinutes: DailyMinutes;
  /** null = pas de rappel */
  reminder: { hour: number; minute: number } | null;
};

export type Settings = {
  theme: 'system' | 'light' | 'dark';
  /** 0,9 à 1,4 */
  textScale: number;
  reduceMotion: 'system' | 'on' | 'off';
  haptics: boolean;
  language: LanguageSetting;
  /** Consentement aux statistiques anonymes (désactivé par défaut, RGPD). */
  analytics: boolean;
};

export type PremiumState = { active: boolean; trial: boolean; expiresAt?: string; willRenew?: boolean };

export type QuizResult = { cardId: string; firstTry: boolean };

export type LessonOutcome = {
  xp: number;
  correct: number;
  total: number;
  perfect: boolean;
  streakEvent: StreakEvent;
  streak: number;
  earnedFreeze: boolean;
  badges: BadgeId[];
  levelUp?: number;
  goalReached: boolean;
};

type State = {
  onboarded: boolean;
  profile: Profile;
  settings: Settings;
  progress: ProgressData;
  /** Dernière carte vue par leçon, pour reprendre où on s'est arrêté. */
  resume: Record<string, number>;
  /** Leçon du jour, figée pour la journée. */
  daily: { day: DayKey; lessonId?: string } | null;
  recentReminders: number[];
  premium: PremiumState;
  explainUsage: { day: DayKey; count: number };
  account: { userId?: string; email?: string; lastSync?: string };

  completeOnboarding: (profile: Profile) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  setResume: (lessonId: string, index: number) => void;
  finishLesson: (lessonId: string, cardsRead: number, quizzes: QuizResult[]) => LessonOutcome;
  answerReview: (id: string, correct: boolean) => void;
  finishReview: () => { streakEvent: StreakEvent; badges: BadgeId[] };
  toggleFavorite: (lessonId: string) => void;
  markAction: (lessonId: string) => void;
  ensureDailyLesson: () => string | undefined;
  setPremium: (premium: PremiumState) => void;
  consumeExplain: (limit: number) => boolean;
  setAccount: (account: State['account']) => void;
  applyRemote: (remote: ProgressData) => void;
  resetProgress: () => void;
};

const DEFAULT_PROFILE: Profile = { goals: [], interests: [], dailyMinutes: 10, reminder: { hour: 19, minute: 0 } };
const DEFAULT_SETTINGS: Settings = { theme: 'system', textScale: 1, reduceMotion: 'system', haptics: true, language: 'auto', analytics: false };

function addXp(progress: ProgressData, amount: number, today: DayKey): ProgressData {
  return {
    ...progress,
    xpTotal: progress.xpTotal + amount,
    xpByDay: { ...progress.xpByDay, [today]: (progress.xpByDay[today] ?? 0) + amount },
    updatedAt: new Date().toISOString(),
  };
}

/** Statistiques utilisées pour attribuer les badges. */
export function badgeStats(progress: ProgressData, paths: Path[], lessonHour?: number): BadgeStats {
  const completedIds = Object.keys(progress.completed);
  const pathsStarted = new Set(completedIds.map((id) => getLesson(id)?.pathId).filter(Boolean));
  return {
    lessonsCompleted: completedIds.length,
    bestStreak: progress.streak.best,
    pathsCompleted: paths.filter((p) => pathProgress(p, progress.completed).ratio === 1).length,
    masteredNotions: Object.values(progress.srs).filter(isMastered).length,
    perfectLessons: Object.values(progress.completed).filter((r) => r.perfect).length,
    distinctPathsStarted: pathsStarted.size,
    actionsDone: Object.keys(progress.actions).length,
    lessonHour,
  };
}

function awardBadges(progress: ProgressData, lessonHour?: number): { progress: ProgressData; badges: BadgeId[] } {
  const won = newBadges(badgeStats(progress, getPaths(), lessonHour), progress.badges);
  if (won.length === 0) return { progress, badges: [] };
  const now = new Date().toISOString();
  return { progress: { ...progress, badges: { ...progress.badges, ...Object.fromEntries(won.map((b) => [b, now])) } }, badges: won };
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      onboarded: false,
      profile: DEFAULT_PROFILE,
      settings: DEFAULT_SETTINGS,
      progress: EMPTY_PROGRESS,
      resume: {},
      daily: null,
      recentReminders: [],
      premium: { active: false, trial: false },
      explainUsage: { day: '', count: 0 },
      account: {},

      completeOnboarding: (profile) => set({ onboarded: true, profile, daily: null }),
      updateProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      setResume: (lessonId, index) => set((s) => ({ resume: { ...s.resume, [lessonId]: index } })),

      finishLesson: (lessonId, cardsRead, quizzes) => {
        const state = get();
        const today = dayKey();
        const before = state.progress;
        const levelBefore = levelInfo(before.xpTotal).level;
        const goal = dailyGoalXp(state.profile.dailyMinutes);
        const goalBefore = (before.xpByDay[today] ?? 0) >= goal;

        const correct = quizzes.filter((q) => q.firstTry).length;
        const perfect = quizzes.length > 0 && correct === quizzes.length;
        const xp = cardsRead * XP.card + correct * XP.quizFirstTry + (quizzes.length - correct) * XP.quizRetry + XP.lessonBonus;

        let progress = addXp(before, xp, today);
        const previous = progress.completed[lessonId];
        const score = quizzes.length ? correct / quizzes.length : 1;
        progress.completed = {
          ...progress.completed,
          [lessonId]: {
            completedAt: previous?.completedAt ?? new Date().toISOString(),
            bestScore: Math.max(previous?.bestScore ?? 0, score),
            times: (previous?.times ?? 0) + 1,
            perfect: (previous?.perfect ?? false) || perfect,
          },
        };
        // Chaque quiz devient une notion à revoir (si elle n'existe pas déjà).
        const srs = { ...progress.srs };
        for (const q of quizzes) {
          const id = itemId(lessonId, q.cardId);
          if (!srs[id]) srs[id] = createItem(lessonId, q.cardId, today);
        }
        progress.srs = srs;

        const streakResult = registerActivity(progress.streak, today);
        progress.streak = streakResult.streak;
        const awarded = awardBadges(progress, new Date().getHours());
        progress = awarded.progress;

        const levelAfter = levelInfo(progress.xpTotal).level;
        const { [lessonId]: _done, ...resume } = state.resume;
        set({ progress, resume });

        return {
          xp,
          correct,
          total: quizzes.length,
          perfect,
          streakEvent: streakResult.event,
          streak: progress.streak.current,
          earnedFreeze: streakResult.earnedFreeze,
          badges: awarded.badges,
          levelUp: levelAfter > levelBefore ? levelAfter : undefined,
          goalReached: !goalBefore && (progress.xpByDay[today] ?? 0) >= goal,
        };
      },

      answerReview: (id, correct) =>
        set((s) => {
          const item = s.progress.srs[id];
          if (!item) return s;
          const today = dayKey();
          let progress: ProgressData = { ...s.progress, srs: { ...s.progress.srs, [id]: reviewItem(item, correct, today) } };
          if (correct) progress = addXp(progress, XP.review, today);
          return { progress };
        }),

      finishReview: () => {
        const today = dayKey();
        const result = registerActivity(get().progress.streak, today);
        const awarded = awardBadges({ ...get().progress, streak: result.streak });
        set({ progress: awarded.progress });
        return { streakEvent: result.event, badges: awarded.badges };
      },

      toggleFavorite: (lessonId) =>
        set((s) => {
          const has = s.progress.favorites.includes(lessonId);
          const favorites = has ? s.progress.favorites.filter((f) => f !== lessonId) : [...s.progress.favorites, lessonId];
          return { progress: { ...s.progress, favorites, updatedAt: new Date().toISOString() } };
        }),

      markAction: (lessonId) =>
        set((s) => {
          if (s.progress.actions[lessonId]) return s;
          let progress = addXp(s.progress, XP.action, dayKey());
          progress = { ...progress, actions: { ...progress.actions, [lessonId]: new Date().toISOString() } };
          return { progress: awardBadges(progress).progress };
        }),

      ensureDailyLesson: () => {
        const { daily, profile, progress } = get();
        const today = dayKey();
        if (daily?.day === today) return daily.lessonId;
        const ranked = rankPaths(getPaths(), profile.goals, profile.interests);
        const lessonId = pickDailyLesson(ranked, progress.completed);
        set({ daily: { day: today, lessonId } });
        return lessonId;
      },

      setPremium: (premium) => set({ premium }),

      consumeExplain: (limit) => {
        const today = dayKey();
        const usage = get().explainUsage;
        const count = usage.day === today ? usage.count : 0;
        if (count >= limit) return false;
        set({ explainUsage: { day: today, count: count + 1 } });
        return true;
      },

      setAccount: (account) => set({ account }),
      applyRemote: (remote) => set((s) => ({ progress: mergeProgress(s.progress, remote) })),
      resetProgress: () => set({ progress: { ...EMPTY_PROGRESS, updatedAt: new Date().toISOString() }, resume: {}, daily: null }),
    }),
    {
      name: 'saviz-store',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        onboarded: s.onboarded,
        profile: s.profile,
        settings: s.settings,
        progress: s.progress,
        resume: s.resume,
        daily: s.daily,
        recentReminders: s.recentReminders,
        premium: s.premium,
        explainUsage: s.explainUsage,
        account: s.account,
      }),
    },
  ),
);

/** Vrai une fois l'état relu depuis le téléphone (évite un flash de l'onboarding). */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useStore.persist.onFinishHydration(onChange),
    () => useStore.persist.hasHydrated(),
    () => false,
  );
}

/** XP gagnés aujourd'hui. */
export function useTodayXp(): number {
  return useStore((s) => s.progress.xpByDay[dayKey()] ?? 0);
}
