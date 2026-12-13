/**
 * Accès au contenu pédagogique.
 *
 * - Valide chaque fichier avec le schéma zod au premier accès (un fichier
 *   invalide est ignoré avec un avertissement, l'app ne plante pas).
 * - Si une langue n'a pas (encore) de contenu, on retombe sur le français.
 */
import { RAW_CONTENT } from './generated';
import { lessonSchema, pathsFileSchema, type Lesson, type Path } from './schema';

export * from './schema';

export const DEFAULT_CONTENT_LANG = 'fr';

type LangContent = { paths: Path[]; lessons: Map<string, Lesson> };
const cache = new Map<string, LangContent>();

function load(lang: string): LangContent {
  const hit = cache.get(lang);
  if (hit) return hit;
  const raw = RAW_CONTENT[lang] ?? RAW_CONTENT[DEFAULT_CONTENT_LANG];
  const parsedPaths = pathsFileSchema.safeParse(raw.paths);
  if (!parsedPaths.success) {
    throw new Error(`content/${lang}/paths.json invalide : ${parsedPaths.error.message}`);
  }
  const lessons = new Map<string, Lesson>();
  for (const [id, data] of Object.entries(raw.lessons)) {
    const parsed = lessonSchema.safeParse(data);
    if (parsed.success) lessons.set(id, parsed.data);
    else console.warn(`Leçon ${id} ignorée (format invalide)`, parsed.error.issues[0]);
  }
  // Un parcours ne garde que les leçons qui existent vraiment.
  const paths = parsedPaths.data.paths.map((p) => ({ ...p, lessons: p.lessons.filter((l) => lessons.has(l)) }));
  const result = { paths, lessons };
  cache.set(lang, result);
  return result;
}

/** Langue de contenu effectivement utilisée pour une langue d'interface. */
export function contentLang(uiLang: string): string {
  return RAW_CONTENT[uiLang] ? uiLang : DEFAULT_CONTENT_LANG;
}

export function getPaths(lang = DEFAULT_CONTENT_LANG): Path[] {
  return load(contentLang(lang)).paths;
}

export function getPath(id: string, lang = DEFAULT_CONTENT_LANG): Path | undefined {
  return getPaths(lang).find((p) => p.id === id);
}

export function getLesson(id: string, lang = DEFAULT_CONTENT_LANG): Lesson | undefined {
  return load(contentLang(lang)).lessons.get(id);
}

export function getAllLessons(lang = DEFAULT_CONTENT_LANG): Lesson[] {
  return getPaths(lang).flatMap((p) => p.lessons.map((id) => getLesson(id, lang)!).filter(Boolean));
}

/** Leçon gratuite = 1re leçon de chaque parcours (la leçon du jour est gérée à part). */
export function isFreeLesson(lesson: Pick<Lesson, 'order'>): boolean {
  return lesson.order === 1;
}

/** Normalise un texte pour la recherche : minuscules, sans accents. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, ' ');
}

/**
 * Recherche plein texte simple dans les titres, sous-titres et mots-clés.
 * Chaque mot de la requête doit apparaître ; le titre compte plus que le reste.
 */
export function searchLessons(query: string, lessons: Lesson[]): Lesson[] {
  const words = normalize(query).split(/\s+/).filter((w) => w.length > 1);
  if (words.length === 0) return [];
  const scored: { lesson: Lesson; score: number }[] = [];
  for (const lesson of lessons) {
    const title = normalize(lesson.title);
    const rest = normalize([lesson.subtitle, ...lesson.keywords].join(' '));
    let score = 0;
    let all = true;
    for (const w of words) {
      if (title.includes(w)) score += 3;
      else if (rest.includes(w)) score += 1;
      else {
        all = false;
        break;
      }
    }
    if (all) scored.push({ lesson, score });
  }
  return scored.sort((a, b) => b.score - a.score).map((s) => s.lesson);
}
