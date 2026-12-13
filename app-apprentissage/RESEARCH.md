# RESEARCH.md : étape 1, recherche avant de coder

*Rapport rédigé le 13 décembre 2026. Projet : app de micro-apprentissage visuel en français (nom à valider).*

> **Comment lire ce rapport.** Les prix des apps changent selon le pays et les promotions. Les chiffres ci-dessous viennent de pages App Store, de sites d'avis (Trustpilot, ComplaintsBoard) ou d'articles, avec la source à chaque fois. Quand une source est un concurrent ou une marque qui vend quelque chose, je le signale. Je n'ai pas pu ouvrir l'App Store directement depuis mon environnement : la recherche s'est faite via un moteur de recherche web.

---

## Résumé en 10 lignes

1. **Le marché est validé, mais il est saturé en anglais.** Imprint, Headway, Blinkist, Nibble et Uptime sont tous en anglais d'abord. Aucun ne fait du visuel animé et interactif *pensé en français*.
2. **Les reproches des utilisateurs sont presque tous les mêmes :** abonnements difficiles à annuler, essais gratuits qui se transforment en débit surprise, prix élevés, contenu parfois superficiel ou répétitif.
3. **Notre angle :** être *l'app honnête*. Un essai clair avec rappel avant le débit, une annulation en deux gestes, du contenu sourcé, et du concret (« Utilise-le aujourd'hui »).
4. **Thèmes porteurs chez les 16-30 ans :** argent (très forte demande en France et en Belgique), psychologie et biais cognitifs, stoïcisme, productivité, IA pratique, négociation.
5. **Monétisation :** un paywall montré tôt (juste après l'onboarding) convertit beaucoup mieux que le freemium pur (environ 10 à 12 % contre environ 2 %), mais il génère plus de remboursements. Je recommande un modèle hybride.
6. **Nom recommandé : « Saviz »** (savoir + visuel). Alternatives : « Kapto » et « Pigéo ». Aucune app ne porte ces noms dans les résultats indexés. Une vérification finale dans App Store Connect est indispensable (voir section 4).

---

## 1. Analyse des concurrents

### Tableau comparatif

| App | Ce que c'est | Prix constatés | Points forts | Ce que les utilisateurs critiquent |
|---|---|---|---|---|
| **Imprint** (Polywise Inc.) | Leçons visuelles en cartes à faire défiler : psychologie, philosophie, histoire, finance, leadership, sciences, tech. Contient aussi des « guides visuels » de best-sellers (ex. *Sapiens*, *Atomic Habits*). Quiz quotidiens, sauvegarde des visuels. | US : **15,99 $/mois, 99,99 $/an** (instantané App Store). Pays-Bas : **89,99 €/an**. Essai gratuit. | Design très soigné, le « storyboard » visuel est salué, les quiz sont jugés utiles. | Prix « bien plus élevé que les autres », débit après un essai oublié, certains disent « on apprend peu ». **Anglais uniquement.** |
| **Headway** | Résumés de livres de non-fiction en 15 min (texte + audio), quiz, flashcards, séries, badges, objectifs quotidiens. | **12,99 $/mois, 89,99 $/an** (US). Autres pays : 19,99 $/mois, 139,99 $/an. | Gros catalogue, format audio, gamification. | Débits après annulation, annulation « délibérément confuse », bascule surprise vers un abonnement **hebdomadaire**, résumés jugés superficiels. |
| **Blinkist** | Pionnier des résumés de livres (texte + audio), essai 7 jours. | **15,99 $/mois**. Annuel : 139,99 $ la 1ʳᵉ année puis 174,99 $ (source : blog de Headway, un concurrent). | Catalogue énorme, marque connue, note Trustpilot de 4,2/5. | Renouvellement automatique mal compris, « essai gratuit trompeur », remboursements difficiles, résumés générés par IA jugés répétitifs, erreurs factuelles signalées. |
| **Brilliant** | Maths, sciences, code. Leçons très interactives : on manipule des éléments à l'écran. | Environ **25 $/mois** (chiffre non officiel, Brilliant ne publie pas de prix fixe). Gratuit : 2 « clés » par jour, donc 2 leçons, avec pubs. | La référence pour le « learning by doing » interactif. | Prix, renouvellements, service client. |
| **Duolingo** | Langues (et maths, musique). Freemium + abonnement « Super ». | Gratuit avec pubs, abonnement payant. | **Le maître de la rétention** : séries de jours, notifications optimisées par algorithme, animations de paliers. | Pression des séries et notifications jugées culpabilisantes (critique connue, pas chiffrée ici). |
| **Nibble** | « Interactive 10-min lessons & quizzes », culture générale. Leçons, vidéos, audio, jeux, chats IA. | **9,99 à 19,99 $/mois** selon le pays, plus des forfaits 3 mois et annuel. | Format interactif et variété de sujets appréciés. | **Le plus critiqué sur la facturation** : débits après annulation, bouton d'annulation introuvable, page d'inscription conçue pour faire payer immédiatement « sans page de confirmation ». |
| **Uptime** | « Knowledge Hacks » de 5 min : résumés visuels de livres, cours, documentaires et podcasts. | Gratuit + Premium. Gagne aussi des commissions d'affiliation. | Format très court, mélange de médias. | Contenu « très répétitif », on décroche vite. |

### Ce qu'on en retient

- **Le visuel animé est rare.** Imprint est le seul à en faire son cœur, et seulement en anglais. Brilliant prouve que l'interactivité (manipuler, glisser) marche, mais il reste cantonné aux maths et aux sciences. **Notre créneau : l'interactivité de Brilliant appliquée aux sujets d'Imprint, en français.**
- **Les résumés de livres sont un terrain miné** (droits d'auteur, contenu jugé superficiel). On s'en tient à des **concepts**, ce qui est à la fois plus sûr juridiquement et plus utile.
- **La confiance est un avantage concurrentiel.** Presque toutes les critiques portent sur la facturation, pas sur le contenu. Notre promesse :
  - un écran d'essai qui montre clairement « Jour 5 : on te rappelle. Jour 7 : premier débit » ;
  - une notification de rappel 2 jours avant la fin de l'essai ;
  - un lien « Gérer / annuler mon abonnement » visible dans les réglages ;
  - aucun forfait hebdomadaire caché.
- **Le contenu doit être vérifié.** Plusieurs avis reprochent des erreurs ou du contenu généré par IA de faible qualité. Chaque leçon aura une section « Sources ».

**Sources :** [Imprint, App Store US](https://apps.apple.com/us/app/imprint-learn-visually/id1482780647?uo=4) · [Imprint, App Store NL](https://apps.apple.com/nl/app/id1482780647) · [Imprint, App Store FR](https://apps.apple.com/FR/app/id1482780647) · [Headway, App Store](https://apps.apple.com/app/id1457185832) · [Headway, page prix](https://makeheadway.com/headway-app-price/) · [Headway, Trustpilot](https://www.trustpilot.com/review/makeheadway.com?page=9) · [Headway, unitQ](https://unitq.com/unitq-scorecards/headway) · [Headway, ComplaintsBoard](https://www.complaintsboard.com/headway-b149612) · [Headway, Gizmodo](https://gizmodo.com/download/headway-daily-micro-learning) · [Blinkist, coût (blog Headway)](https://makeheadway.com/blog/blinkist-cost) · [Blinkist, Trustpilot](https://www.trustpilot.com/review/blinkist.com?page=2) · [Blinkist, Google Play](https://play.google.com/store/apps/eventdetails/4832105311715238027) · [Brilliant, aide prix](https://brilliant.org/help/pricing-and-plans/how-much-does-brilliant-premium-cost/) · [Brilliant, avis SkillScouter](https://skillscouter.com/brilliant-review-math-science-coding/) · [Nibble, App Store](https://apps.apple.com/us/app/-/id6444046612) · [Nibble, Trustpilot](https://www.trustpilot.com/review/nibble-app.com?page=8) · [Nibble, ComplaintsBoard](https://www.complaintsboard.com/nibble-b148456) · [Uptime, App Store](https://apps.apple.com/app/id1505323328) · [Uptime, TechRadar](https://www.techradar.com/computing/websites-apps/uptime) · [Uptime, Product Hunt](https://www.producthunt.com/products/uptime-3)

---

## 2. Les thèmes qui marchent chez les 16-30 ans

### Ce que disent les données

| Thème | Signal | Source |
|---|---|---|
| **Argent et finances perso** | France : **80 % des 18-24 ans** veulent une éducation financière à l'école, et **66 %** s'informent via vidéos, tutos, apps ou simulateurs (étude AFG/Elabe 2025). | [AFG/Elabe 2025](https://www.afg.asso.fr/app/uploads/2025/07/AFG-Study_Elabe-EN.pdf) |
| | Belgique : **96 % des 18-25 ans** parlent d'argent, **34 %** tous les jours, et **3 sur 10** ont été influencés par des « finfluenceurs » dans une décision financière (enquête FSMA/Wikifin 2025, 1 000 jeunes). | [Wikifin, communiqué](https://www.wikifin.be/fr/propos-de-wikifin/communiques-de-presse/10e-edition-de-la-semaine-de-largent-les-jeunes-veulent-en) |
| | France : **36 % des 18-24 ans** disent avoir été victimes d'une arnaque financière (sondage SPAK 2026). | [Moneyvox](https://www.moneyvox.fr/votre-argent/actualites/107992/arnaque-etf-retraite-ia-les-jeunes-adultes-en-demande-education-financiere) |
| | US : rembourser ses dettes (38 %) et apprendre à investir (34 %) sont les grands objectifs de la Gen Z (enquête Chime, une marque). | [Chime FinTok Wrapped 2025](https://www.chime.com/newsroom/news/fintok-wrapped-2025-the-year-money-trends-turned-into-real-savings/) |
| **Apprendre via le format court** | France : le hashtag **#ApprendreSurTikTok** dépassait **3,2 milliards de vues**, sur **21,4 millions** d'utilisateurs mensuels (chiffres de TikTok, 2023). | [TikTok Newsroom FR](https://newsroom.tiktok.com/france-mau-octobre-2023?lang=fr) |
| **Contenu fiable** | La Gen Z se tourne vers du contenu plus crédible, porté par des experts (étude Raptive). Selon Psychology Today, plus de 83 % des conseils santé mentale sur TikTok seraient trompeurs (étude citée, non vérifiée par nous). | [Raptive](https://prnewswire.com/news-releases/new-gen-z-research-reveals-a-shift-toward-credible-expert-driven-open-web-content-302350718.html) · [Psychology Today](https://www.psychologytoday.com/us/blog/the-human-algorithm/202503/tiktok-therapy-how-gen-zs-trend-is-reshaping-mental-health) |
| **Psychologie et biais cognitifs** | Biais cognitifs, styles d'attachement et « gaslighting » font partie du vocabulaire courant de la Gen Z. Aucun classement chiffré fiable n'existe ; c'est un signal qualitatif. | [Science News Today](https://www.sciencenewstoday.org/gen-zs-favorite-pop-psych-theories-you-should-know) · [Trill Mag](https://www.trillmag.com/?p=303323) |
| **Stoïcisme** | Très présent sur TikTok, surtout chez les jeunes hommes. Une version déformée (« broicism ») y circule : suppression des émotions, posture virile. | [Irish Times 2024](https://www.irishtimes.com/life-style/people/2024/05/25/the-thinking-tiktoker-why-stoicism-is-having-a-moment) · [IJoC 2025](https://ijoc.org/index.php/ijoc/article/download/24706/5025) |
| **IA** | **92 %** des Gen Z interrogés utilisent l'IA pour apprendre, mais ce sont aussi ceux qui ont le plus de mal à *appliquer* ce qu'ils apprennent (Preply). À l'inverse, seuls 18 % des salariés Gen Z veulent développer des « compétences IA » (Seramount, US). Conclusion : l'IA pratique intéresse, les formations « compétences IA » beaucoup moins. | [Fortune, Preply](https://fortune.com/2026/10/01/gen-z-ai-learning-struggle-to-apply-survey/) · [Fortune, Seramount](https://fortune.com/2026/11/21/gen-z-workers-ai-skills-seramount-survey/) |

### Les 6 parcours que je propose (à valider)

| # | Parcours | Pourquoi | Exemples de leçons (concepts, pas de résumés de livres) |
|---|---|---|---|
| 1 | **L'argent sans prise de tête** | Plus forte demande mesurée en France et en Belgique. Lien direct avec tes études de commerce. | Intérêts composés, inflation, budget 50/30/20, diversification, repérer une arnaque. |
| 2 | **Ton cerveau te ment : les biais cognitifs** | Très viral, parfait pour l'animation visuelle et les quiz « piège ». | Biais de confirmation, ancrage, coûts irrécupérables, effet de halo, aversion à la perte. |
| 3 | **Le stoïcisme, le vrai** | Tendance forte. Différenciation possible : montrer la vraie philosophie, pas la caricature. | Dichotomie du contrôle, les 4 vertus, *premeditatio malorum*, émotions et jugements. |
| 4 | **Négocier et convaincre** | Utile tout de suite (job, stage, loyer). C'est ton domaine. | BATNA (meilleure alternative), ancrage en négociation, écoute active, gagnant-gagnant. |
| 5 | **Productivité et habitudes** | Thème majeur du self-improvement, avec beaucoup de science solide. | Boucle de l'habitude, répétition espacée, loi de Parkinson, matrice d'Eisenhower, *deep work*. |
| 6 | **L'IA : comprendre et s'en servir** | Utilisation massive, mais difficulté à appliquer. Notre « Utilise-le aujourd'hui » répond pile à ce manque. | Comment marche un LLM, écrire un bon prompt, hallucinations, IA et vie privée. |

**Thèmes en réserve** pour plus tard : économie (offre et demande, inflation, banques centrales), marketing et business (positionnement, effets de réseau), sciences du cerveau (sommeil, dopamine, mémoire).

**Ce qu'on évite** : la « dark psychology » au sens « manipuler les autres ». On la traite plutôt sous l'angle *« reconnaître et se protéger de la manipulation »*. Pas non plus de conseils santé mentale ni de conseils financiers personnalisés : on explique des concepts, avec un avertissement.

---

## 3. Rétention et monétisation : ce qui marche

### a) La science de l'apprentissage, notre base

- **Répétition espacée** : réviser à intervalles croissants est nettement plus efficace que réviser en bloc. Une méta-analyse de référence couvre 317 expériences. → [Cepeda et al., 2006, *Psychological Bulletin*](https://pubmed.ncbi.nlm.nih.gov/16719566/)
- **Effet test** (*retrieval practice*) : se tester améliore la mémorisation à long terme, plus que relire. → [Roediger & Karpicke, 2006, *Psychological Science*](https://pubmed.ncbi.nlm.nih.gov/16507066/)
- **En pratique dans l'app :** quiz au milieu et à la fin de chaque leçon, puis la notion revient à J+1, J+3, J+7, J+21 (algorithme ajusté selon les réponses).

### b) Rétention (inspirée de Duolingo, à notre façon)

| Mécanique | Preuve | Notre version |
|---|---|---|
| **Série de jours** | Chez Duolingo, les utilisateurs qui atteignent 7 jours de série ont **3,6× plus de chances de finir leur cours** (corrélation, pas causalité). Un test du « pari de série » a augmenté la rétention à J7 de **+14 %**. | Série + « gel de série » gagnable, pour éviter la culpabilisation. |
| **Animations de palier** | Une animation de célébration a augmenté de **+1,7 %** la part de nouveaux utilisateurs encore actifs à J7 (Duolingo). | Célébrations animées à 3, 7, 30 et 100 jours, avec retour haptique. |
| **Notifications intelligentes** | Duolingo choisit le message de rappel par un algorithme « bandit » qui évite de répéter le même message (étude publiée, environ 200 millions de notifications). | Variété de messages, envoi à l'heure habituelle de l'utilisateur, limite d'1 par jour, ton bienveillant. |
| **Objectif quotidien** | Standard chez Headway et Duolingo. | 5, 10 ou 15 min choisi dans l'onboarding. |

Sources : [Duolingo, séries](https://blog.duolingo.com/how-duolingo-streak-builds-habit) · [Duolingo, amélioration de la série](https://blog.duolingo.com/improving-the-streak) · [Duolingo Engineering](https://making.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals) · [Yancey & Settles, KDD 2020](https://research.duolingo.com/papers/yancey.kdd20.pdf)

### c) Monétisation : les chiffres

Données RevenueCat (115 000 apps), via des résumés secondaires :

- **Paywall « dur »** (montré tôt, obligatoire pour accéder au contenu) : environ **12,1 %** des téléchargements deviennent payants en 35 jours, contre environ **2,2 %** en freemium (rapport 2025). Dans le rapport 2026 : **10,7 % contre 2,1 %**.
- **82 % des essais démarrent le jour de l'installation.** Le moment clé est donc la fin de l'onboarding.
- Revers du paywall dur : environ **5,8 % de remboursements, contre 3,4 %** en freemium (analyse tierce).
- Valeur annuelle médiane par payeur : environ **49 $** (paywall dur) contre environ **24 $** (freemium) (analyse tierce, à prendre comme indication).

Sources : [RevenueCat, SOSA 2025](https://revenuecat.com/state-of-subscription-apps-2025) · [Résumé RocketShip HQ](https://www.rocketshiphq.com/revenuecat-state-of-subscription-apps-2025-summary/) · [SaaStr](https://saastr.com/the-top-10-learnings-from-revenuecats-state-of-subscription-apps-how-115000-mobile-apps-deliver-16b-in-revenue-whats-working-whats-quietly-killing-growth) · [Airbridge, hard paywall vs freemium](https://www.airbridge.io/en/blog/hard-paywall-vs-freemium-2026) · [RevenueCat, benchmarks 2026](https://revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026)

### d) Mon modèle recommandé : un hybride honnête

1. **Onboarding personnalisé** (objectifs, intérêts, temps par jour) → **une vraie mini-leçon interactive** pour faire vivre le « wow » avant de demander quoi que ce soit.
2. **Paywall juste après**, avec essai gratuit de 7 jours, frise visuelle de l'essai et rappel J-2. Il reste **fermable** : on n'impose rien.
3. **Version gratuite** : la leçon du jour, la 1ʳᵉ leçon de chaque parcours, les révisions espacées des leçons déjà faites, la série de jours.
4. **Premium** : tous les parcours, « Explique-moi autrement » (IA), « Utilise-le aujourd'hui » personnalisé, mode hors ligne.
5. **Prix à tester** (hypothèse, sous Imprint à 89,99 €/an) : **7,99 €/mois** et **44,99 €/an** (affiché « 3,75 €/mois », annuel mis en avant). Pas de forfait hebdomadaire. Prix étudiant envisageable plus tard. **Mise à jour : 5,99 €/mois et 49,99 €/an (4,17 €/mois), décidé après la recherche.**
6. On mesure la conversion et les remboursements, puis on ajuste (RevenueCat permet de tester plusieurs paywalls).

---

## 4. Le nom : 3 propositions

### Critères

Court (2 syllabes), sans accent obligatoire, prononçable en français, anglais, allemand et espagnol, évoque « comprendre » ou « visuel », éloigné d'« Imprint », libre sur les stores.

### Noms écartés car déjà pris (vérifiés)

Déclic (plusieurs apps, dont des apps éducatives), Prismo (app d'apprentissage avec répétition espacée !), Klaro (une dizaine d'apps, dont apprentissage et brain training), Inko, Lumeo (une app de résumés de livres en polonais), Tilto (jeux Android), Clin d'œil (app de français en Suisse), Vizavi, Sepio, Pépite / Pepitt (flashcards avec répétition espacée).

### Les 3 options

| | Nom | Sens | Points forts | Risques |
|---|---|---|---|---|
| ⭐ **1** | **Saviz** | **Sav**oir + **vi**suali**z**er. En anglais, on entend aussi *savvy* (malin) et *viz* (visualisation). | Raconte exactement le produit dans les deux langues principales. Sonne comme une marque tech. Aucune app trouvée sous ce nom. | « Saviz » est aussi un prénom persan (un développeur s'appelle Saviz Artang, sans app de ce nom). Aucun conflit trouvé. |
| **2** | **Kapto** | Du latin *capto* (saisir). Fonctionne dans les 4 langues : « t'as **capté** ? » (FR), ***captar*** = piger (ES), ***kapiert*** ? (DE), ***capture*** (EN). | Le meilleur sens multilingue. Aucune app « Kapto » trouvée. | **Homophone de « Capto »**, une app iPhone récente de prise de notes avec IA. Risque de confusion et, potentiellement, de marque. |
| **3** | **Pigéo** | De « **pigé !** » (compris !). Familier et sympathique. | Ton jeune, très français, aucune app trouvée. | Sens perdu hors francophonie. Proche de *pigeon* (moqueries possibles). Moins adapté à l'expansion EN/DE/ES. |

**Ma recommandation : Saviz.** C'est le meilleur équilibre entre sens, disponibilité et potentiel international. Sous-titre App Store possible : « Saviz : apprendre en images ».

### Méthode et limites

- **Méthode :** recherches ciblées sur `apps.apple.com` et `play.google.com`, plus une recherche web générale pour les marques. Résultats au 13/12/2026.
- **Limite :** l'API de recherche App Store n'était pas accessible depuis mon environnement. Une app très récente ou non indexée a donc pu m'échapper.
- **Avant de valider définitivement, sur ton iPad (15 min) :**
  1. Chercher le nom dans l'App Store et le Google Play.
  2. Vérifier la marque sur [TMview](https://www.tmdn.org/tmview/) (UE + Benelux), classes 9 (logiciels) et 41 (éducation).
  3. Vérifier que le nom de domaine est libre (ex. saviz.app).
  4. Le test qui fait foi : dans App Store Connect, à la création de l'app, Apple refuse un nom déjà utilisé. On réserve le nom à ce moment-là.

---

## 5. Ce que j'attends de toi

1. **Le nom** : Saviz, Kapto, Pigéo, ou une autre idée ?
2. **Les 6 parcours** : OK tels quels, ou tu veux en changer ?
3. **Le modèle de prix** : OK pour l'hybride (paywall fermable après la 1ʳᵉ leçon, 7,99 €/mois, 44,99 €/an) ?

Dès que tu valides, je passe à l'étape 2 (produit), puis au code.
