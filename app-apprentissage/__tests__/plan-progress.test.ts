import { getPaths, getLesson } from '@/content';
import { canOpenLesson, pickDailyLesson, rankPaths, scorePath, todayActionText } from '@/lib/plan';
import { EMPTY_PROGRESS, mergeProgress } from '@/lib/progress';
import { pickMessageIndex, reminderDays, trialReminderDate } from '@/lib/reminders';
import { createItem } from '@/lib/srs';

describe('plan personnalisé', () => {
  const paths = getPaths('fr');

  it('donne +3 pour un intérêt et +2 pour un objectif', () => {
    const ia = paths.find((p) => p.id === 'ia')!;
    expect(scorePath(ia, ['ai'], ['ia'])).toBe(5);
    expect(scorePath(ia, ['money'], [])).toBe(0);
  });

  it('classe d’abord le parcours le plus pertinent', () => {
    const ranked = rankPaths(paths, ['calm'], ['stoicisme']);
    expect(ranked[0].id).toBe('stoicisme');
  });

  it('la leçon du jour suit le parcours principal puis passe au suivant', () => {
    const ranked = rankPaths(paths, ['money'], ['argent']);
    expect(pickDailyLesson(ranked, {})).toBe('argent-1');
    const done = Object.fromEntries(['argent-1', 'argent-2', 'argent-3', 'argent-4', 'argent-5'].map((id) => [id, { completedAt: 'x' }]));
    expect(pickDailyLesson(ranked, done)).toBe(`${ranked[1].id}-1`);
  });

  it('accès : 1re leçon gratuite, leçon du jour gratuite, le reste en Premium', () => {
    expect(canOpenLesson({ id: 'ia-1', order: 1 }, { premium: false })).toBe(true);
    expect(canOpenLesson({ id: 'ia-3', order: 3 }, { premium: false })).toBe(false);
    expect(canOpenLesson({ id: 'ia-3', order: 3 }, { premium: false, dailyLessonId: 'ia-3' })).toBe(true);
    expect(canOpenLesson({ id: 'ia-3', order: 3 }, { premium: true })).toBe(true);
  });

  it('« Utilise-le aujourd’hui » s’adapte à l’objectif quand une variante existe', () => {
    const lesson = getLesson('argent-1')!;
    expect(todayActionText(lesson, [])).toBe(lesson.useToday.text);
    const goal = Object.keys(lesson.useToday.byGoal ?? {})[0] as 'money' | undefined;
    if (goal) expect(todayActionText(lesson, [goal])).toBe(lesson.useToday.byGoal![goal]);
  });
});

describe('rappels', () => {
  it('ne répète pas un des 3 derniers messages', () => {
    for (let i = 0; i < 200; i++) {
      const idx = pickMessageIndex([1, 2, 3]);
      expect([1, 2, 3]).not.toContain(idx);
      expect(idx).toBeGreaterThanOrEqual(0);
      expect(idx).toBeLessThan(15);
    }
  });

  it('saute aujourd’hui si l’objectif est atteint', () => {
    expect(reminderDays({ today: '2026-02-01', goalReachedToday: true, reminderPassed: false, days: 2 })).toEqual(['2026-02-02', '2026-02-03']);
    expect(reminderDays({ today: '2026-02-01', goalReachedToday: false, reminderPassed: false, days: 2 })).toEqual(['2026-02-01', '2026-02-02']);
  });

  it('rappel de fin d’essai 2 jours avant, seulement dans le futur', () => {
    const now = new Date('2026-02-01T10:00:00Z');
    expect(trialReminderDate(new Date('2026-02-08T10:00:00Z'), now)?.toISOString()).toBe('2026-02-06T10:00:00.000Z');
    expect(trialReminderDate(new Date('2026-02-02T10:00:00Z'), now)).toBeNull();
  });
});

describe('fusion de la progression entre appareils', () => {
  it('ne perd aucun progrès', () => {
    const a = {
      ...EMPTY_PROGRESS,
      completed: { 'ia-1': { completedAt: '2026-01-02', bestScore: 0.5, times: 1, perfect: false } },
      srs: { 'ia-1:q1': { ...createItem('ia-1', 'q1', '2026-01-02'), reviews: 3, box: 3 } },
      xpTotal: 100,
      xpByDay: { '2026-01-02': 40 },
      streak: { current: 3, best: 3, lastActiveDay: '2026-01-04', freezes: 0, frozenDays: [] },
      favorites: ['ia-1'],
      badges: { 'first-lesson': '2026-01-02' },
    };
    const b = {
      ...EMPTY_PROGRESS,
      completed: {
        'ia-1': { completedAt: '2026-01-01', bestScore: 1, times: 2, perfect: true },
        'argent-1': { completedAt: '2026-01-03', bestScore: 1, times: 1, perfect: true },
      },
      srs: { 'ia-1:q1': { ...createItem('ia-1', 'q1', '2026-01-01'), reviews: 1 } },
      xpTotal: 80,
      xpByDay: { '2026-01-02': 30, '2026-01-03': 50 },
      streak: { current: 8, best: 8, lastActiveDay: '2026-01-03', freezes: 1, frozenDays: [] },
      favorites: ['argent-1'],
      badges: { 'first-lesson': '2026-01-01' },
    };
    const m = mergeProgress(a, b);
    expect(Object.keys(m.completed).sort()).toEqual(['argent-1', 'ia-1']);
    expect(m.completed['ia-1']).toEqual({ completedAt: '2026-01-01', bestScore: 1, times: 2, perfect: true });
    expect(m.srs['ia-1:q1'].reviews).toBe(3);
    expect(m.xpByDay).toEqual({ '2026-01-02': 40, '2026-01-03': 50 });
    expect(m.xpTotal).toBe(100);
    expect(m.streak).toMatchObject({ current: 3, lastActiveDay: '2026-01-04', best: 8 });
    expect(m.favorites.sort()).toEqual(['argent-1', 'ia-1']);
    expect(m.badges['first-lesson']).toBe('2026-01-01');
  });
});
