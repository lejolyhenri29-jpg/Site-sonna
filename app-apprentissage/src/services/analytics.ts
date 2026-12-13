/**
 * Statistiques d'usage, UNIQUEMENT après consentement (RGPD).
 *
 * Volontairement sans dépendance pour l'instant : brancher ici un outil
 * respectueux de la vie privée hébergé dans l'UE (ex. PostHog EU, Aptabase)
 * avant le lancement. Aucun identifiant publicitaire n'est collecté.
 */
import { useStore } from '@/store';

type EventName =
  | 'onboarding_done'
  | 'lesson_start'
  | 'lesson_done'
  | 'review_done'
  | 'paywall_view'
  | 'trial_start'
  | 'explain_open';

export function track(event: EventName, props: Record<string, string | number | boolean> = {}): void {
  if (!useStore.getState().settings.analytics) return;
  if (__DEV__) console.log('[analytics]', event, props);
}
