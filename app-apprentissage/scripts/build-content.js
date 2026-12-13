#!/usr/bin/env node
/* global __dirname */
/**
 * Génère src/content/generated.ts à partir des fichiers de content/.
 *
 * Pourquoi ? Metro (le « bundler » de React Native) a besoin de `require`
 * écrits en dur pour embarquer les JSON dans l'app. Ce script les écrit pour
 * nous : ajouter une leçon = ajouter un fichier JSON puis lancer `npm run content`.
 *
 * Usage : node scripts/build-content.js [--check]
 *   --check : n'écrit rien, échoue si le fichier généré n'est pas à jour (CI).
 */
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const contentDir = path.join(root, 'content');
const outFile = path.join(root, 'src', 'content', 'generated.ts');

const languages = fs
  .readdirSync(contentDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

let out = '';
out += '/* eslint-disable */\n';
out += '// ⚠️ Fichier généré par scripts/build-content.js : ne pas modifier à la main.\n';
out += '// Lance `npm run content` après avoir ajouté ou supprimé un fichier dans content/.\n\n';
out += 'export const RAW_CONTENT: Record<string, { paths: unknown; lessons: Record<string, unknown> }> = {\n';

for (const lang of languages) {
  const lessonsDir = path.join(contentDir, lang, 'lessons');
  const hasPaths = fs.existsSync(path.join(contentDir, lang, 'paths.json'));
  if (!hasPaths) continue;
  const lessonFiles = fs.existsSync(lessonsDir)
    ? fs.readdirSync(lessonsDir).filter((f) => f.endsWith('.json')).sort()
    : [];
  out += `  ${JSON.stringify(lang)}: {\n`;
  out += `    paths: require('../../content/${lang}/paths.json'),\n`;
  out += '    lessons: {\n';
  for (const file of lessonFiles) {
    const id = file.replace(/\.json$/, '');
    out += `      ${JSON.stringify(id)}: require('../../content/${lang}/lessons/${file}'),\n`;
  }
  out += '    },\n';
  out += '  },\n';
}
out += '};\n';

// Index des cartes pour la fonction serveur « explain » : le serveur relit
// lui-même le texte de la carte (il ne fait pas confiance au texte envoyé par l'app).
const cards = {};
for (const lang of languages) {
  const lessonsDir = path.join(contentDir, lang, 'lessons');
  if (!fs.existsSync(lessonsDir)) continue;
  for (const file of fs.readdirSync(lessonsDir).filter((f) => f.endsWith('.json')).sort()) {
    const lesson = JSON.parse(fs.readFileSync(path.join(lessonsDir, file), 'utf8'));
    for (const card of lesson.cards) {
      if (card.type === 'concept' || card.type === 'example' || card.type === 'intro') {
        cards[`${lang}:${lesson.id}:${card.id}`] = { lesson: lesson.title, title: card.title, body: card.body };
      }
    }
  }
}
const cardsFile = path.join(root, 'supabase', 'functions', '_shared', 'cards.json');
const cardsOut = JSON.stringify(cards) + '\n';

if (process.argv.includes('--check')) {
  const currentCards = fs.existsSync(cardsFile) ? fs.readFileSync(cardsFile, 'utf8') : '';
  if (currentCards !== cardsOut) {
    console.error('supabase/functions/_shared/cards.json n’est pas à jour. Lance `npm run content`.');
    process.exit(1);
  }
  const current = fs.existsSync(outFile) ? fs.readFileSync(outFile, 'utf8') : '';
  if (current !== out) {
    console.error('src/content/generated.ts n’est pas à jour. Lance `npm run content`.');
    process.exit(1);
  }
  console.log('Contenu : index à jour ✔');
} else {
  fs.writeFileSync(outFile, out);
  fs.mkdirSync(path.dirname(cardsFile), { recursive: true });
  fs.writeFileSync(cardsFile, cardsOut);
  console.log(`Contenu : ${outFile} généré (${languages.join(', ')})`);
}
