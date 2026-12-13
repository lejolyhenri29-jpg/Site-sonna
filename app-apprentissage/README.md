# Saviz : l'app

> « Saviz » est un nom de travail. Pour le changer, modifie `src/config/brand.json`.

Application mobile (iPhone, Android, et aussi web pour la démo) de micro-apprentissage visuel en français.
Elle est faite avec **Expo** (React Native + TypeScript) et se compile dans le cloud avec **EAS**, donc **aucun Mac n'est nécessaire**.

## Ce qu'il y a dedans

| Dossier | Contenu |
|---|---|
| `content/` | Les leçons en JSON : 6 parcours de 5 leçons (voir `content/README.md`) |
| `src/app/` | Les écrans (un fichier = un écran, géré par expo-router) |
| `src/visuals/` | Les 20 visuels animés, dessinés en code (SVG), sans images sous copyright |
| `src/quiz/` | Les 4 types de quiz : choix multiple, vrai/faux, remettre dans l'ordre, trier |
| `src/lib/` | La logique pure et testée : répétition espacée, XP, séries, badges, plan |
| `src/services/` | Abonnements (RevenueCat), notifications, compte (Supabase), IA |
| `src/i18n/` | Les textes de l'interface (FR, EN ; DE et ES utilisent l'anglais en attendant) |
| `supabase/` | Le serveur optionnel : synchro et « Explique-moi autrement » par IA |
| `__tests__/` | Les tests automatiques |

## Commandes

```bash
npm install          # installer
npm start            # lancer en développement (QR code pour Expo Go / dev build)
npm run web          # voir l'app dans le navigateur
npm run content      # régénérer l'index après avoir modifié content/
npm run check        # tout vérifier : contenu, typage, lint, tests
```

## Ajouter ou modifier une leçon

1. Modifier ou ajouter un fichier dans `content/fr/lessons/`, en suivant `content/README.md`.
2. Si c'est une nouvelle leçon, l'ajouter à son parcours dans `content/fr/paths.json`.
3. Lancer `npm run content`. Le script vérifie le format et refuse un JSON invalide.

## Sans configuration, l'app marche déjà

- **Sans clés RevenueCat** : mode démo, et « S'abonner » active Premium sans payer. Pratique pour tester et faire les captures.
- **Sans Supabase** : pas de compte ni de synchro, et l'IA est remplacée par les explications écrites à la main.

Les clés à renseigner avant la publication sont listées dans `.env.example`. La clé de l'API Claude ne va **jamais** dans l'app : elle reste sur le serveur (voir `supabase/README.md`).

## Publication

Tout se fait depuis un iPad, avec EAS dans le cloud : voir `LAUNCH.md` (étape 6).
