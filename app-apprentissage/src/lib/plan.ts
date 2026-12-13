/**
 * Plan personnalisé et leçon du jour.
 *
 * - Chaque parcours reçoit un score : +3 si l'utilisateur l'a choisi comme
 *   intérêt, +2 s'il correspond à un de ses objectifs. Le meilleur devient
 *   « Mon parcours ».
 * - La leçon du jour est choisie UNE fois par jour puis figée (elle est
 *   gratuite même si elle n'est pas la 1re leçon d'un parcours).
 */
import type { GoalId, Lesson, Path } from '@/content/schema';

export type CompletedMap = Partial<Record<string, { completedAt: string }>>;

export function scorePath(path: Path, goals: GoalId[], interests: string[]): number {
  let score = 0;
  if (interests.includes(path.id)) score += 3;
  if (path.goals.some((g) => goals.includes(g))) score += 2;
  return score;
}

/** Parcours triés du plus pertinent au moins pertinent (ordre d'origine en cas d'égalité). */
export function rankPaths(paths: Path[], goals: GoalId[], interests: string[]): Path[] {
  return paths
    .map((path, index) => ({ path, index, score: scorePath(path, goals, interests) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((x) => x.path);
}

export function pathProgress(path: Path, completed: CompletedMap): { done: number; total: number; ratio: number } {
  const done = path.lessons.filter((id) => completed[id]).length;
  const total = path.lessons.length;
  return { done, total, ratio: total ? done / total : 0 };
}

export function nextLessonInPath(path: Path, completed: CompletedMap): string | undefined {
  return path.lessons.find((id) => !completed[id]);
}

/**
 * Choisit la leçon du jour : la suite du parcours principal, sinon la 1re
 * leçon non faite des parcours suivants dans l'ordre du plan.
 * Renvoie undefined si tout est terminé.
 */
export function pickDailyLesson(rankedPaths: Path[], completed: CompletedMap): string | undefined {
  for (const path of rankedPaths) {
    const next = nextLessonInPath(path, completed);
    if (next) return next;
  }
  return undefined;
}

/** Accès à une leçon : gratuite (1re du parcours), leçon du jour, ou Premium. */
export function canOpenLesson(lesson: Pick<Lesson, 'id' | 'order'>, opts: { premium: boolean; dailyLessonId?: string }): boolean {
  return opts.premium || lesson.order === 1 || lesson.id === opts.dailyLessonId;
}

/** Texte « Utilise-le aujourd'hui » adapté au premier objectif qui a une variante. */
export function todayActionText(lesson: Lesson, goals: GoalId[]): string {
  const byGoal = lesson.useToday.byGoal ?? {};
  for (const goal of goals) {
    const text = byGoal[goal];
    if (text) return text;
  }
  return lesson.useToday.text;
}
