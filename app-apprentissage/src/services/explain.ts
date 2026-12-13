/**
 * « Explique-moi autrement ».
 *
 * 1. Explication écrite à la main dans le contenu (`alt`) si elle existe pour ce style.
 * 2. Premium + serveur configuré : explication sur mesure générée par l'IA
 *    (fonction Supabase `explain`, qui garde la clé de l'API côté serveur).
 * En cas d'erreur réseau, on retombe sur l'explication écrite à la main.
 */
import type { AltExplanation, GoalId, TextCard } from '@/content';
import { getAppUserId } from '@/services/purchases';
import { supabase } from '@/services/supabase';
import { useStore } from '@/store';

export type ExplainStyle = AltExplanation['style'];
export const EXPLAIN_STYLES: ExplainStyle[] = ['simple', 'analogy', 'example'];
export const AI_DAILY_LIMIT = 30;

export type ExplainResult =
  | { source: 'ai'; text: string }
  | { source: 'handwritten'; text: string; reason?: 'premium' | 'limit' | 'error' | 'offline' }
  | { source: 'none'; reason?: 'premium' | 'limit' | 'error' | 'offline' };

export const aiAvailable = supabase !== null;

function handwritten(card: TextCard, style: ExplainStyle): string | undefined {
  return card.alt?.find((a) => a.style === style)?.text ?? (style !== 'simple' ? undefined : card.alt?.[0]?.text);
}

export async function explainCard(opts: { lessonId: string; card: TextCard; style: ExplainStyle; goals: GoalId[]; lang: string }): Promise<ExplainResult> {
  const { lessonId, card, style, goals, lang } = opts;
  const fallback = handwritten(card, style);
  const withReason = (reason: 'premium' | 'limit' | 'error' | 'offline'): ExplainResult =>
    fallback ? { source: 'handwritten', text: fallback, reason } : { source: 'none', reason };

  const state = useStore.getState();
  if (!supabase) return withReason('offline');
  if (!state.premium.active) return withReason('premium');
  if (!state.consumeExplain(AI_DAILY_LIMIT)) return withReason('limit');

  try {
    const appUserId = await getAppUserId();
    if (!appUserId) return withReason('error');
    // Seuls des identifiants sont envoyés : le serveur relit lui-même le texte de la carte.
    const { data, error } = await supabase.functions.invoke<{ text: string }>('explain', {
      body: { lessonId, cardId: card.id, style, goal: goals[0] ?? null, lang, appUserId },
    });
    if (error || !data?.text) return withReason('error');
    return { source: 'ai', text: data.text };
  } catch {
    return withReason('error');
  }
}
