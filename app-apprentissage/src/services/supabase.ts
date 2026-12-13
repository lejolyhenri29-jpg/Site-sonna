/**
 * Compte optionnel et synchronisation (Supabase).
 *
 * - Connexion sans mot de passe : un code à 6 chiffres envoyé par e-mail.
 * - La progression est stockée dans la table `progress` (une ligne par
 *   utilisateur), protégée par des règles RLS : chacun ne voit que ses données.
 * - Si les variables EXPO_PUBLIC_SUPABASE_* ne sont pas définies, tout ce
 *   module est simplement désactivé : l'app marche 100 % en local.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

import { EMPTY_PROGRESS, type ProgressData } from '@/lib/progress';
import { linkPurchasesToUser } from '@/services/purchases';
import { useStore } from '@/store';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, {
        auth: {
          storage: AsyncStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: Platform.OS === 'web',
        },
      })
    : null;

export const accountsEnabled = supabase !== null;

export async function sendLoginCode(email: string): Promise<void> {
  if (!supabase) throw new Error('disabled');
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
  if (error) throw error;
}

export async function verifyLoginCode(email: string, token: string): Promise<void> {
  if (!supabase) throw new Error('disabled');
  const { data, error } = await supabase.auth.verifyOtp({ email, token, type: 'email' });
  if (error) throw error;
  const user = data.user;
  if (user) {
    useStore.getState().setAccount({ userId: user.id, email: user.email ?? email });
    await linkPurchasesToUser(user.id);
    await syncProgress();
  }
}

/**
 * Synchronise dans les deux sens : récupère la version en ligne, la fusionne
 * avec la version locale (sans rien perdre), puis renvoie le résultat.
 */
export async function syncProgress(): Promise<boolean> {
  if (!supabase) return false;
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) return false;

  const { data, error } = await supabase.from('progress').select('data').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  if (data?.data) useStore.getState().applyRemote({ ...EMPTY_PROGRESS, ...(data.data as Partial<ProgressData>) });

  const merged = useStore.getState().progress;
  const { error: upsertError } = await supabase
    .from('progress')
    .upsert({ user_id: userId, data: merged, updated_at: new Date().toISOString() });
  if (upsertError) throw upsertError;
  useStore.getState().setAccount({ ...useStore.getState().account, lastSync: new Date().toISOString() });
  return true;
}

export async function signOut(): Promise<void> {
  if (supabase) await supabase.auth.signOut();
  await linkPurchasesToUser(null);
  useStore.getState().setAccount({});
}

/**
 * Suppression définitive du compte (exigence Apple + droit à l'effacement RGPD).
 * Passe par la fonction serveur `delete-account`, seule autorisée à supprimer un utilisateur.
 */
export async function deleteAccount(): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.functions.invoke('delete-account', { method: 'POST' });
  if (error) throw error;
  await signOut();
}
