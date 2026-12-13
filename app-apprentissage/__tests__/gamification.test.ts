import { EMPTY_STREAK, levelInfo, newBadges, registerActivity, visibleStreak, xpForLevel, dailyGoalXp, type BadgeStats } from '@/lib/gamification';

describe('niveaux', () => {
  it('suit la règle « passer le niveau n coûte 50 × n XP »', () => {
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(2)).toBe(50);
    expect(xpForLevel(3)).toBe(150);
    expect(xpForLevel(4)).toBe(300);
  });

  it('calcule le niveau et la progression', () => {
    expect(levelInfo(0)).toMatchObject({ level: 1, current: 0, needed: 50 });
    expect(levelInfo(49).level).toBe(1);
    expect(levelInfo(50)).toMatchObject({ level: 2, current: 0, needed: 100 });
    expect(levelInfo(200)).toMatchObject({ level: 3, current: 50, needed: 150 });
  });

  it('objectif quotidien : 6 XP par minute', () => {
    expect(dailyGoalXp(5)).toBe(30);
    expect(dailyGoalXp(10)).toBe(60);
    expect(dailyGoalXp(15)).toBe(90);
  });
});

describe('série de jours', () => {
  it('démarre, se prolonge et ne compte qu’une fois par jour', () => {
    let s = registerActivity(EMPTY_STREAK, '2026-01-01');
    expect(s.event).toBe('started');
    s = registerActivity(s.streak, '2026-01-01');
    expect(s.event).toBe('same-day');
    s = registerActivity(s.streak, '2026-01-02');
    expect(s.event).toBe('extended');
    expect(s.streak.current).toBe(2);
  });

  it('repart à 1 après un jour manqué sans gel', () => {
    const start = { ...EMPTY_STREAK, current: 5, best: 5, lastActiveDay: '2026-01-05' };
    const s = registerActivity(start, '2026-01-07');
    expect(s.event).toBe('reset');
    expect(s.streak).toMatchObject({ current: 1, best: 5 });
  });

  it('un gel sauve automatiquement un jour manqué', () => {
    const start = { ...EMPTY_STREAK, current: 9, best: 9, lastActiveDay: '2026-01-05', freezes: 1 };
    const s = registerActivity(start, '2026-01-07');
    expect(s.event).toBe('saved-by-freeze');
    expect(s.streak).toMatchObject({ current: 10, freezes: 0, frozenDays: ['2026-01-06'] });
  });

  it('gagne un gel tous les 7 jours, 2 au maximum', () => {
    let streak = { ...EMPTY_STREAK, current: 6, best: 6, lastActiveDay: '2026-01-06', freezes: 2 };
    let r = registerActivity(streak, '2026-01-07');
    expect(r.earnedFreeze).toBe(false);
    streak = { ...streak, freezes: 0 };
    r = registerActivity(streak, '2026-01-07');
    expect(r.earnedFreeze).toBe(true);
    expect(r.streak.freezes).toBe(1);
  });

  it('la série affichée tombe à 0 quand elle est perdue', () => {
    const s = { ...EMPTY_STREAK, current: 4, best: 4, lastActiveDay: '2026-01-05', freezes: 1 };
    expect(visibleStreak(s, '2026-01-06')).toBe(4);
    expect(visibleStreak(s, '2026-01-07')).toBe(4);
    expect(visibleStreak(s, '2026-01-08')).toBe(0);
  });
});

describe('badges', () => {
  const base: BadgeStats = { lessonsCompleted: 0, bestStreak: 0, pathsCompleted: 0, masteredNotions: 0, perfectLessons: 0, distinctPathsStarted: 0, actionsDone: 0 };

  it('attribue les badges une seule fois', () => {
    const stats = { ...base, lessonsCompleted: 1, bestStreak: 7, lessonHour: 6 };
    const won = newBadges(stats, {});
    expect(won).toEqual(expect.arrayContaining(['first-lesson', 'streak-3', 'streak-7', 'early-bird']));
    expect(won).not.toContain('night-owl');
    expect(newBadges(stats, Object.fromEntries(won.map((id) => [id, 'x'])))).toEqual([]);
  });
});
