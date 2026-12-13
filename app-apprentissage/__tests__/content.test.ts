/**
 * Valide TOUT le contenu pédagogique : format, cohérence des identifiants,
 * liens entre parcours et leçons, et règles de qualité éditoriale.
 */
import fs from 'node:fs';
import path from 'node:path';

import { lessonSchema, pathsFileSchema, searchLessons, type Lesson } from '@/content';

const contentDir = path.join(__dirname, '..', 'content');
const languages = fs.readdirSync(contentDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

const readJson = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));

describe.each(languages)('contenu « %s »', (lang) => {
  const pathsFile = pathsFileSchema.parse(readJson(path.join(contentDir, lang, 'paths.json')));
  const lessonDir = path.join(contentDir, lang, 'lessons');
  const files = fs.readdirSync(lessonDir).filter((f) => f.endsWith('.json'));
  const lessons: Lesson[] = [];

  it.each(files)('%s respecte le schéma', (file) => {
    const result = lessonSchema.safeParse(readJson(path.join(lessonDir, file)));
    if (!result.success) throw new Error(`${file} : ${JSON.stringify(result.error.issues, null, 2)}`);
    expect(result.data.id).toBe(file.replace(/\.json$/, ''));
    lessons.push(result.data);
  });

  it('chaque leçon listée dans un parcours existe, et inversement', () => {
    const listed = pathsFile.paths.flatMap((p) => p.lessons);
    const ids = files.map((f) => f.replace(/\.json$/, ''));
    expect([...listed].sort()).toEqual([...ids].sort());
    expect(new Set(listed).size).toBe(listed.length);
  });

  it('pathId et order sont cohérents avec paths.json', () => {
    for (const p of pathsFile.paths) {
      p.lessons.forEach((id, index) => {
        const lesson = lessons.find((l) => l.id === id)!;
        expect(lesson.pathId).toBe(p.id);
        expect(lesson.order).toBe(index + 1);
      });
    }
  });

  it('règles éditoriales : ids de cartes uniques, au moins un quiz, un récap à la fin, a11y sur chaque visuel', () => {
    for (const lesson of lessons) {
      const ids = lesson.cards.map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(lesson.cards.some((c) => c.type === 'quiz')).toBe(true);
      expect(lesson.cards[lesson.cards.length - 1].type).toBe('recap');
      for (const card of lesson.cards) {
        if ((card.type === 'intro' || card.type === 'concept' || card.type === 'example') && card.visual) {
          expect(card.a11y && card.a11y.length > 10).toBeTruthy();
        }
        if (card.type === 'quiz' && card.quiz.kind === 'order') {
          expect(new Set(card.quiz.items).size).toBe(card.quiz.items.length);
        }
      }
    }
  });

  it('la recherche trouve une leçon par mot-clé, sans tenir compte des accents', () => {
    const found = searchLessons('interets composes', lessons);
    if (lang === 'fr') expect(found[0]?.id).toBe('argent-1');
  });
});
