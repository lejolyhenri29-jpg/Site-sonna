# PRODUCT.md : étape 2, le produit

*Spécification fonctionnelle de Saviz. Elle sert de référence pour le contenu (étape 3), le code (étape 4) et le design (étape 5).*

---

## 0. Décisions prises

| Sujet | Décision | Remarque |
|---|---|---|
| Nom | **Saviz** (nom de travail) | Défini à un seul endroit (`src/config/brand.ts` + `app.config.ts`). À confirmer dans App Store Connect avant la publication. |
| Parcours | Les 6 de RESEARCH.md : Argent, Biais cognitifs, Stoïcisme, Négociation, Productivité, IA | 5 leçons chacun = 30 leçons au lancement. |
| Modèle économique | Hybride : mini-leçon offerte → paywall fermable avec essai de 7 jours | 5,99 €/mois, 49,99 €/an (soit 4,17 €/mois, -30 % ; prix à tester). |
| Langues | Français au lancement, structure prête pour EN, DE, ES | Textes d'interface et contenu séparés par langue. |
| Mascotte | **Sépi**, une petite seiche qui dessine les idées avec son encre et change de couleur selon le sujet | Détaillée dans DESIGN.md (étape 5). |

---

## 1. Vision

> **Comprendre une idée qui compte en 4 minutes, la voir s'animer sous ses doigts, et s'en servir le jour même.**

Pour qui : les 16-30 ans francophones curieux, qui apprennent déjà sur TikTok ou YouTube mais veulent du contenu fiable, qui se retient et qui sert à quelque chose.

Les 4 promesses qui nous distinguent :

1. **On voit l'idée.** Chaque carte a une animation qui *montre* le concept, et souvent on peut la toucher.
2. **On la retient.** Quiz actifs et répétition espacée, basés sur la recherche en sciences cognitives.
3. **On s'en sert.** Chaque leçon finit par « Utilise-le aujourd'hui », une action concrète et personnalisée.
4. **On nous fait confiance.** Contenu sourcé, essai transparent, annulation facile, pas de culpabilisation.

---

## 2. Parcours utilisateur principal

```
Premier lancement
  └─ Écran d'accueil (Sépi dessine le logo)
      └─ Onboarding (6 écrans, ~60 s)
          1. Objectif principal (choix multiple)
          2. Centres d'intérêt (au moins 2 thèmes)
          3. Temps par jour (5, 10 ou 15 min)
          4. Heure du rappel (ou « pas de rappel »)
          5. « On construit ton parcours… » (animation)
          6. Ton plan personnalisé (aperçu des parcours triés)
      └─ Première mini-leçon offerte (3 cartes + 1 quiz)
      └─ Paywall (essai de 7 jours, fermable)
      └─ Accueil

Usage quotidien
  Accueil → Leçon du jour → cartes → quiz → « Utilise-le aujourd'hui » → récompense (XP, série)
         → Révisions du jour (notions qui reviennent)
```

---

## 3. Écrans

| Écran | Rôle | Contenu clé |
|---|---|---|
| **Accueil** (onglet 1) | Savoir quoi faire aujourd'hui | Salutation, série de jours, anneau d'objectif quotidien, carte « Leçon du jour », bloc « Révisions (n) », « Continuer mon parcours ». |
| **Explorer** (onglet 2) | Bibliothèque | Recherche, catégories en couleur, parcours avec progression, favoris. |
| **Réviser** (onglet 3) | Répétition espacée | Nombre de notions à revoir, session de révision (cartes questions/réponses), calendrier des prochaines révisions. |
| **Profil** (onglet 4) | Progrès et réglages | Niveau, XP, badges, statistiques, réglages (thème, taille du texte, rappels, langue, abonnement, compte, confidentialité). |
| **Parcours** | Détail d'un parcours | Description, leçons (verrouillées ou non), progression. |
| **Lecteur de leçon** | Cœur de l'app | Cartes plein écran, barre de progression, tap pour avancer, bouton « Explique-moi autrement », favori. |
| **Fin de leçon** | Récompense | XP gagnés (compteur animé), série, « Utilise-le aujourd'hui », sources, suivante. |
| **Paywall** | Abonnement | Bénéfices, frise de l'essai, choix mensuel ou annuel, restaurer, conditions, fermer. |
| **Onboarding** | Personnalisation | Voir section 2. |

---

## 4. Fonctionnalités détaillées

### 4.1 Onboarding personnalisé

- **Questions :**
  - Objectif : « Mieux gérer mon argent », « Mieux penser et décider », « Être plus serein », « Réussir mes études et ma carrière », « Comprendre l'IA », « Juste apprendre des trucs cool ».
  - Intérêts : les 6 parcours.
  - Temps par jour : 5, 10 ou 15 min.
  - Heure du rappel.
- **Construction du plan :** chaque parcours reçoit un score = intérêt choisi (+3) + lien avec l'objectif (+2). Les parcours sont triés par score, et le premier devient « Mon parcours ».
- **Objectif quotidien en XP :** 5 min = 30 XP, 10 min = 60 XP, 15 min = 90 XP (une leçon complète rapporte environ 30 à 40 XP).
- **Critère d'acceptation :** l'onboarding se termine en moins de 90 secondes ; chaque écran a un bouton « Passer » sauf le premier.

### 4.2 Leçons en cartes

- **Durée :** 3 à 5 minutes, soit 6 à 10 cartes.
- **Types de cartes :**
  - `intro` : accroche, question intrigante ;
  - `concept` : explication + visuel animé ;
  - `example` : cas concret ;
  - `quiz` : question active ;
  - `recap` : résumé en 3 points.
- **Navigation :** tap à droite = suivante, tap à gauche = précédente. Une carte quiz bloque la suite tant qu'on n'a pas répondu.
- **Visuels :** chaque carte peut avoir un `visual` choisi parmi une bibliothèque de visuels animés paramétrables (courbe qui se dessine, barres, matrice 2×2, jauge, cycle, cercles à trier, jetons, comparaison…). Le contenu JSON choisit le visuel et ses paramètres, **sans toucher au code**.
- **Interactifs :** certains visuels réagissent au doigt (curseur pour changer un paramètre, éléments à glisser).
- **Critère :** 60 images/seconde sur un iPhone récent, animations désactivées si l'option « Réduire les animations » du système est active.

### 4.3 Quiz actifs

| Type | Interaction | Alternative accessible (VoiceOver) |
|---|---|---|
| QCM | Toucher une réponse | Native |
| Vrai / Faux | Deux gros boutons | Native |
| Remettre dans l'ordre | Glisser les éléments | Boutons ↑ ↓ sur chaque élément |
| Glisser-déposer (classer) | Glisser chaque étiquette dans une catégorie | Toucher l'étiquette puis la catégorie |

- **Retour :** immédiat (couleur + haptique + explication courte). En cas d'erreur, la bonne réponse et l'explication s'affichent, puis la question est reposée en fin de leçon.
- **XP :** bonne réponse du premier coup = 5 XP, après erreur = 2 XP.

### 4.4 Répétition espacée

- **Notions :** chaque quiz réussi crée une « notion » à revoir (la question devient une carte de révision).
- **Algorithme :** des boîtes de Leitner avec des intervalles de **1, 3, 7, 16, 35 et 90 jours**.
  - Bonne réponse : la notion monte d'une boîte.
  - Mauvaise réponse : retour à la boîte 1 (revue le lendemain).
  - Après la boîte 6 : notion « maîtrisée ».
- **Session de révision :** 10 notions au maximum par jour, les plus en retard d'abord.
- **Critère :** fonctions pures, testées (planification, montée et descente de boîte, tri).

### 4.5 Gamification

| Élément | Règle |
|---|---|
| **XP** | Carte lue = 1, quiz = 5 ou 2, leçon terminée = +10, révision juste = 3, « Utilise-le aujourd'hui » coché = +5. |
| **Niveau** | XP nécessaire pour passer le niveau n = 50 × n (niveau 2 à 50 XP, niveau 3 à 150 XP cumulés, etc.). |
| **Série de jours** | +1 si au moins 1 leçon ou 1 session de révision dans la journée (heure locale). |
| **Gel de série** | Un gel est gagné tous les 7 jours de série (2 au maximum). Il protège automatiquement un jour manqué. |
| **Objectif quotidien** | Anneau qui se remplit avec l'XP du jour ; célébration quand il est atteint. |
| **Badges** | 12 au lancement : première leçon, 3/7/30/100 jours de série, 1er parcours terminé, 50 notions maîtrisées, sans-faute, curieux (3 thèmes), « Utilise-le » ×10, lève-tôt, noctambule. |

Pas de classement public au lancement (moins de pression, plus de RGPD simple).

### 4.6 Leçon du jour et notifications

- **Leçon du jour :** la prochaine leçon du parcours principal ; si elle est déjà faite, la première leçon non faite d'un parcours qui intéresse l'utilisateur.
- **Notifications locales :** pas de serveur, et plus respectueux de la vie privée.
  - **Rappel quotidien** à l'heure choisie, **seulement si** l'objectif n'est pas encore atteint. Le message est tiré au hasard parmi 15 variantes, sans répéter les 3 derniers.
  - **Révisions :** « 5 notions t'attendent » quand il y en a au moins 5.
  - **Fin d'essai :** rappel **2 jours avant** la fin de l'essai gratuit (promesse de transparence).
  - **Maximum 1 notification par jour** (hors rappel de fin d'essai). Ton bienveillant, jamais culpabilisant.

### 4.7 Bibliothèque

- Catégories (une couleur chacune), recherche plein texte sur les titres, sous-titres et mots-clés des leçons.
- Favoris : une carte ou une leçon entière (cœur).
- Progression par parcours (anneau) et globale.

### 4.8 « Explique-moi autrement » (IA)

- **Bouton** sur chaque carte `concept` et `example`.
- **3 styles proposés :**
  1. « Plus simple » (comme à un ado de 12 ans) ;
  2. « Avec une analogie » ;
  3. « Avec un exemple de ma vie » (selon l'objectif choisi à l'onboarding).
- **Fonctionnement :**
  1. L'app appelle **notre serveur** (fonction Supabase Edge). La clé de l'IA n'est **jamais** dans l'app.
  2. Le serveur appelle l'API Claude d'Anthropic avec le texte de la carte et des consignes strictes : rester fidèle au concept, ne rien inventer, 80 mots au maximum, en français.
  3. La réponse est mise en cache par carte et par style pour limiter les coûts.
- **Hors ligne ou sans serveur configuré :** chaque carte peut contenir des explications alternatives écrites à la main (`alt`), affichées à la place. La fonctionnalité marche donc dès le premier jour, même sans IA.
- **Limites :**
  - gratuit : explications écrites à la main uniquement ;
  - Premium : IA, 30 demandes par jour.
- **Mention :** « Généré par IA, peut contenir des erreurs. »

### 4.9 « Utilise-le aujourd'hui »

- Chaque leçon a une action concrète, avec une variante selon l'objectif de l'utilisateur quand c'est pertinent.
- Case « Je l'ai fait » (+5 XP). Une liste « Mes actions » dans le profil garde l'historique.
- Option (Premium) : « Rappelle-le-moi ce soir » (notification locale).

### 4.10 Abonnement

- **Gratuit :**
  - la 1ʳᵉ leçon de chaque parcours ;
  - la leçon du jour ;
  - les révisions des leçons déjà faites ;
  - la série de jours, l'XP et les badges ;
  - les explications alternatives écrites à la main.
- **Premium :**
  - toutes les leçons ;
  - l'IA « Explique-moi autrement » ;
  - le rappel « Utilise-le » ;
  - les futurs parcours.
- **Produits RevenueCat :** `saviz_monthly` (5,99 €), `saviz_annual` (49,99 €, essai gratuit de 7 jours). L'accès Premium s'appelle `premium`.
- **Paywall :**
  - **affiché :** après la mini-leçon de l'onboarding, puis au toucher d'une leçon verrouillée ;
  - **toujours présent :** bouton fermer, bouton « Restaurer mes achats », liens vers les conditions et la confidentialité ;
  - **frise de l'essai :** « Aujourd'hui : accès complet → Jour 5 : rappel → Jour 7 : début de l'abonnement ».
- **Gérer l'abonnement :** un lien direct dans les réglages ouvre la page d'abonnements Apple ou Google.

### 4.11 Thème et accessibilité

- **Thèmes :** clair, sombre, ou automatique (système).
- **Taille du texte :** le réglage du système est respecté, avec en plus un curseur dans l'app (90 % à 140 %).
- **VoiceOver / TalkBack :** chaque visuel a une description textuelle (`a11y` dans le JSON), chaque bouton un libellé, et les quiz ont des alternatives sans glisser (voir 4.3).
- **Animations :** l'option « Réduire les animations » du système est respectée (les visuels s'affichent directement dans leur état final).
- **Contrastes :** WCAG AA minimum (4,5:1 pour le texte).

### 4.12 Multilingue

- **Interface :** fichiers `src/i18n/fr.json` (puis `en.json`, `de.json`, `es.json`).
- **Contenu :** `content/fr/…` (puis `content/en/…`). Si une langue n'a pas encore de contenu, on retombe sur le français.
- La langue suit celle du téléphone, et on peut la changer dans les réglages.

### 4.13 Sauvegarde et compte

- **Par défaut :** tout est sauvegardé sur le téléphone (aucun compte nécessaire).
- **Compte optionnel** (Supabase, e-mail par lien magique ou « Se connecter avec Apple ») pour synchroniser sa progression entre appareils.
- **Suppression du compte** possible depuis l'app (obligatoire pour Apple et le RGPD).

---

## 5. Modèle de données (côté app)

```ts
Progress {
  completedLessons: { [lessonId]: { completedAt, score } }
  currentLesson?: { lessonId, cardIndex }
  xp: number
  dailyXp: { [YYYY-MM-DD]: number }
  streak: { current, best, lastActiveDay, freezes }
  reviews: { [notionId]: { box, dueDay, lapses, lessonId } }
  favorites: { lessons: string[], cards: string[] }
  badges: { [badgeId]: earnedAt }
  actionsDone: { [lessonId]: doneAt }
}
Settings { theme, textScale, reminderTime, language, hapticsEnabled }
Profile  { goal, interests[], minutesPerDay, onboardingDone }
```

Contenu (JSON) :

```
content/
  fr/
    paths.json            ← liste des parcours (id, titre, couleur, icône, leçons)
    lessons/<id>.json     ← une leçon = des cartes
```

Le format exact est documenté dans `content/README.md` (étape 3).

---

## 6. Indicateurs de succès

| Indicateur | Objectif au lancement |
|---|---|
| Fin de l'onboarding | > 80 % |
| Fin de la 1ʳᵉ leçon | > 70 % |
| Démarrage d'essai (installations → essai) | > 8 % |
| Essai → payant | > 35 % |
| Rétention J7 | > 25 % |
| Note App Store | ≥ 4,6 |

Ce sont des objectifs internes, pas des chiffres du marché.

**Mesure :** analytics respectueuses de la vie privée (événements anonymes, sans publicité ciblée), activées seulement après consentement dans l'UE. Détails dans LAUNCH.md.

---

## 7. Ce qui est dans la V1 et ce qui vient après

| V1 (lancement) | V1.1 et suivantes |
|---|---|
| 6 parcours, 30 leçons, FR | EN, DE, ES |
| Tout ce qui est décrit plus haut | Widgets iOS (série, leçon du jour) |
| | Mode audio (lecture des cartes à voix haute) |
| | Défis entre amis |
| | Nouveaux parcours chaque mois |
| | Prix étudiant |
