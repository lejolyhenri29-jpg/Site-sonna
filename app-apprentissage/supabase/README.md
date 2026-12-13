# Serveur (Supabase) : optionnel

L'app fonctionne **sans serveur** : progression sur le téléphone, explications
écrites à la main. Le serveur ajoute deux choses :

1. **Compte et synchronisation** entre appareils (connexion par code e-mail).
2. **« Explique-moi autrement » par IA** pour les abonnés Premium.

## Mise en place (une fois, depuis un navigateur)

1. Crée un projet sur supabase.com (région **Europe**, ex. Francfort, pour le RGPD).
2. Dans *SQL Editor*, colle et exécute `migrations/20261213000000_init.sql`.
3. Dans *Authentication → Providers → Email*, active « Email OTP » (code à 6 chiffres).
4. Déploie les fonctions (via la CLI Supabase, ou le bouton GitHub Actions décrit dans LAUNCH.md) :
   ```
   supabase functions deploy explain --no-verify-jwt
   supabase functions deploy delete-account
   supabase secrets set ANTHROPIC_API_KEY=… REVENUECAT_SECRET_KEY=… EXPLAIN_MODEL=…
   ```
5. Copie l'URL du projet et la clé **anon** dans les variables `EXPO_PUBLIC_SUPABASE_URL`
   et `EXPO_PUBLIC_SUPABASE_ANON_KEY` (voir `.env.example`).

## Coût de l'IA

Chaque explication est mise en **cache pour tout le monde** (carte + style + objectif).
Le contenu actuel compte 132 cartes « expliquables » : même si chacune est
demandée dans tous les styles, cela fait au plus quelques milliers de générations
**au total**, pas par utilisateur.

Le secret `EXPLAIN_MODEL` contient l'identifiant du modèle Claude à utiliser (liste à jour
sur la documentation d'Anthropic, page « Models overview ») : le dernier modèle **Opus** pour
la meilleure qualité, ou le dernier **Haiku** pour un coût encore plus bas (environ 40 fois moins cher).
Sans ce secret, l'app affiche simplement les explications écrites à la main.

`cards.json` est généré par `npm run content` : ne le modifie pas à la main.
