# Guide du contenu : ajouter ou modifier une leçon sans toucher au code

Tout le contenu de l'app est dans ce dossier `content/`, en fichiers JSON (du texte structuré). Tu peux les modifier directement sur GitHub depuis ton iPad : ouvre le fichier, puis touche le crayon ✏️ « Edit ».

```
content/
  fr/                     ← français
    paths.json            ← la liste des parcours
    lessons/
      argent-1.json       ← une leçon = un fichier
      argent-2.json
      …
  en/                     ← (plus tard) anglais, même structure
```

> **Si une langue n'a pas encore une leçon, l'app affiche la version française.**

---

## 1. Ajouter une leçon en 4 étapes

1. **Copie** une leçon existante (par exemple `lessons/biais-1.json`) sous un nouveau nom, par exemple `lessons/biais-6.json`.
2. **Modifie** `id` (`"biais-6"`), `order` (`6`), le titre, les cartes, les sources.
3. **Ajoute** l'id à la liste `lessons` du bon parcours dans `paths.json`.
4. **Vérifie** : le test automatique `npm test` contrôle tout le contenu (champs obligatoires, réponses de quiz valides, visuels connus). Sur GitHub, il tourne tout seul à chaque modification (onglet « Actions ») : une coche verte ✅ veut dire que tout est bon.

**Règles d'or :**
- Des **concepts expliqués avec nos mots**, jamais de résumé de livre.
- **Chaque chiffre a une source** dans `sources`. Pas de source, pas de chiffre.
- Les **citations d'auteurs anciens** (Épictète, Sénèque…) sont dans le domaine public, mais on utilise **notre propre traduction**.
- 6 à 10 cartes, **40 à 80 mots** par carte, au moins **2 quiz** par leçon.

---

## 2. Format d'un parcours (`paths.json`)

| Champ | Exemple | Rôle |
|---|---|---|
| `id` | `"argent"` | Identifiant unique, sans espace ni accent. |
| `title` / `subtitle` / `description` | | Textes affichés. |
| `color` | `"mint"` | Couleur du parcours : `mint`, `violet`, `amber`, `coral`, `blue`, `teal`. |
| `icon` | `"💶"` | Un emoji. |
| `goals` | `["money", "career"]` | Objectifs de l'onboarding liés à ce parcours (sert à construire le plan). |
| `lessons` | `["argent-1", …]` | Les leçons, dans l'ordre. **La 1ʳᵉ est gratuite.** |

Objectifs possibles : `money` (argent), `mind` (mieux penser), `calm` (sérénité), `career` (études et carrière), `ai` (IA), `curious` (culture générale).

---

## 3. Format d'une leçon

```json
{
  "id": "biais-1",
  "pathId": "biais",
  "order": 1,
  "title": "Le biais de confirmation",
  "subtitle": "Pourquoi on ne voit que ce qui nous donne raison",
  "minutes": 4,
  "keywords": ["biais", "croyances"],
  "disclaimer": "(optionnel) Avertissement affiché en bas de la leçon",
  "cards": [ … ],
  "useToday": {
    "text": "L'action concrète, par défaut",
    "byGoal": { "money": "Variante pour ceux qui ont choisi l'objectif argent" }
  },
  "sources": [
    { "label": "Auteur (année), titre, revue", "url": "https://… (optionnel)" }
  ]
}
```

### Les types de cartes

| `type` | Usage | Champs |
|---|---|---|
| `intro` | Accroche | `title`, `body`, `visual` (optionnel), `a11y` |
| `concept` | Explication | `title`, `body`, `visual`, `a11y`, `alt` (optionnel) |
| `example` | Cas concret | comme `concept` |
| `quiz` | Question | `quiz` (voir plus bas) |
| `recap` | Résumé final | `title`, `points` (liste de phrases) |

- **`a11y`** : la description du visuel pour les personnes aveugles (VoiceOver). **Obligatoire** dès qu'il y a un visuel.
- **`alt`** : explications alternatives écrites à la main pour le bouton « Explique-moi autrement ». `style` vaut `simple` (plus simple), `analogy` (une analogie) ou `example` (un exemple concret).

```json
"alt": [
  { "style": "simple", "text": "…" },
  { "style": "analogy", "text": "…" }
]
```

### Les types de quiz

**QCM**
```json
{ "kind": "mcq", "question": "…", "options": ["A", "B", "C", "D"], "answer": 2, "explanation": "…" }
```
`answer` = la position de la bonne réponse, **en commençant à 0** (ici « C »).

**Vrai ou faux**
```json
{ "kind": "truefalse", "statement": "…", "answer": true, "explanation": "…" }
```

**Remettre dans l'ordre** : écris les éléments **dans le bon ordre**, l'app les mélange.
```json
{ "kind": "order", "question": "…", "items": ["Premier", "Deuxième", "Troisième"], "explanation": "…" }
```

**Classer (glisser-déposer)**
```json
{
  "kind": "sort", "question": "…",
  "categories": [ { "id": "a", "label": "Besoin" }, { "id": "b", "label": "Envie" } ],
  "items": [ { "label": "Loyer", "category": "a" }, { "label": "Resto", "category": "b" } ],
  "explanation": "…"
}
```

Chaque quiz réussi devient une notion à réviser (répétition espacée).

---

## 4. Catalogue des visuels animés

Chaque visuel s'écrit `"visual": { "kind": "…", …réglages }`. Les couleurs possibles sont `mint`, `violet`, `amber`, `coral`, `blue`, `teal`, `muted`.

| `kind` | Ce qu'il montre | Réglages | Exemple |
|---|---|---|---|
| `bigNumber` | Un chiffre qui compte jusqu'à sa valeur | `value`, `prefix`, `suffix`, `decimals`, `label` | `{ "kind": "bigNumber", "value": 66, "suffix": " jours", "decimals": 0, "label": "en moyenne" }` |
| `bars` | Des barres qui poussent (valeurs négatives acceptées) | `bars: [{label, value, color}]`, `format` (`number`, `percent`, `euro`), `unit` | voir `argent-1` |
| `split` | Un anneau partagé en parts | `segments: [{label, value, color}]`, `unit` | voir `argent-3` |
| `curve` | Une courbe qui se dessine | `series: [{preset, label, color}]`, `xLabel`, `yLabel`. Presets : `exponential`, `linear`, `forgetting`, `spaced`, `plateau` | voir `productivite-2` |
| `compound` | Intérêts composés, avec curseur des années | `monthly`, `rate`, `years`, `maxYears`, `interactive` | voir `argent-1` |
| `shrink` | Un billet qui perd du pouvoir d'achat | `amount`, `rate`, `years`, `interactive` | voir `argent-2` |
| `diversify` | Des paniers d'œufs, un seul tombe | `count` | voir `argent-4` |
| `balance` | Une balance qui penche | `left: {label, weight}`, `right: {label, weight}` | voir `biais-4` |
| `range` | Une échelle avec zones et repères | `min`, `max`, `unit`, `ranges: [{label, from, to, color}]`, `markers: [{label, value}]` | voir `negociation-2` |
| `circles` | Deux cercles (dedans / dehors), on touche les éléments | `inner`, `outer`, `items: [{label, inside}]` | voir `stoicisme-1` |
| `matrix` | Une matrice 2×2 | `xLabel`, `yLabel`, `quadrants` (4 textes : haut-gauche, haut-droite, bas-gauche, bas-droite) | voir `productivite-3` |
| `flow` | Des étapes reliées par des flèches (en boucle si `loop: true`) | `steps: [{label, sub, icon}]`, `loop` | voir `productivite-1` |
| `stack` | Des blocs qui s'empilent | `blocks: [{label, sub}]` | voir `ia-3` |
| `checklist` | Une liste qui se coche | `items: [{text, tone}]`, `tone` = `good`, `bad` ou `neutral` | voir `argent-5` |
| `iconGrid` | Une grille d'icônes | `items: [{icon, label}]`, `columns` | voir `stoicisme-2` |
| `iceberg` | Partie visible et partie cachée | `aboveLabel`, `belowLabel`, `above: [...]`, `below: [...]` | voir `negociation-5` |
| `filter` | Un filtre qui ne laisse passer qu'une couleur | `kept`, `rejected` | voir `biais-1` |
| `tokens` | Une IA qui choisit le mot suivant | `prompt`, `steps: [{options: [{token, p}]}]` | voir `ia-1` |
| `lifeGrid` | Une grille de points (années de vie) | `total`, `filled`, `columns`, `labelFilled`, `labelLeft` | voir `stoicisme-5` |
| `quote` | Une citation mise en scène | `text`, `author`, `source` | voir `stoicisme-3` |

Besoin d'un nouveau type de visuel ? Il faut alors ajouter un composant dans le code (`src/visuals/`) : c'est la seule chose qui nécessite un développeur.
