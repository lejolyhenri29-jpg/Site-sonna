/**
 * Abonnements via RevenueCat.
 *
 * - Sur iOS/Android avec une clé RevenueCat : vrais achats (App Store / Google Play).
 * - Sur le web ou sans clé (développement) : « mode démo » qui simule les
 *   offres, pour pouvoir tester tout le parcours sans payer.
 *
 * L'état Premium est recopié dans le store (et donc gardé hors ligne).
 */
import { Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

import { PRODUCTS } from '@/config/brand';
import { useStore, type PremiumState } from '@/store';

const API_KEY = Platform.select({
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
});

export const isDemoMode = Platform.OS === 'web' || !API_KEY;

export type Plan = {
  id: 'annual' | 'monthly';
  price: string;
  pricePerMonth: string | null;
  /** Prix en nombre, pour calculer l'économie de l'annuel. */
  amount: number;
  hasTrial: boolean;
  /** Package RevenueCat (absent en mode démo) */
  pkg?: PurchasesPackage;
};

let configured = false;

function toPremium(info: CustomerInfo): PremiumState {
  const ent = info.entitlements.active[PRODUCTS.entitlement];
  if (!ent?.isActive) return { active: false, trial: false };
  return {
    active: true,
    trial: ent.periodType === 'TRIAL',
    expiresAt: ent.expirationDate ?? undefined,
    willRenew: ent.willRenew,
  };
}

/** À appeler une fois au démarrage. */
export async function initPurchases(): Promise<void> {
  if (isDemoMode || configured) return;
  configured = true;
  Purchases.configure({ apiKey: API_KEY! });
  Purchases.addCustomerInfoUpdateListener((info) => useStore.getState().setPremium(toPremium(info)));
  try {
    useStore.getState().setPremium(toPremium(await Purchases.getCustomerInfo()));
  } catch {
    // Hors ligne : on garde l'état mis en cache.
  }
}

export async function loadPlans(): Promise<Plan[]> {
  if (isDemoMode) {
    return [
      { id: 'annual', price: '44,99 €', pricePerMonth: '3,75 €', amount: 44.99, hasTrial: true },
      { id: 'monthly', price: '7,99 €', pricePerMonth: '7,99 €', amount: 7.99, hasTrial: false },
    ];
  }
  const offerings = await Purchases.getOfferings();
  const current = offerings.current;
  const plans: Plan[] = [];
  if (current?.annual) {
    const p = current.annual.product;
    plans.push({ id: 'annual', price: p.priceString, pricePerMonth: p.pricePerMonthString, amount: p.price, hasTrial: p.introPrice?.price === 0, pkg: current.annual });
  }
  if (current?.monthly) {
    const p = current.monthly.product;
    plans.push({ id: 'monthly', price: p.priceString, pricePerMonth: p.pricePerMonthString, amount: p.price, hasTrial: p.introPrice?.price === 0, pkg: current.monthly });
  }
  return plans;
}

export type PurchaseResult = 'success' | 'cancelled' | 'error';

export async function purchase(plan: Plan): Promise<PurchaseResult> {
  if (isDemoMode || !plan.pkg) {
    const expires = new Date(Date.now() + (plan.hasTrial ? 7 : 30) * 86_400_000);
    useStore.getState().setPremium({ active: true, trial: plan.hasTrial, expiresAt: expires.toISOString(), willRenew: true });
    return 'success';
  }
  try {
    const { customerInfo } = await Purchases.purchasePackage(plan.pkg);
    const premium = toPremium(customerInfo);
    useStore.getState().setPremium(premium);
    return premium.active ? 'success' : 'error';
  } catch (e) {
    return (e as { userCancelled?: boolean | null }).userCancelled ? 'cancelled' : 'error';
  }
}

export async function restore(): Promise<boolean> {
  if (isDemoMode) return useStore.getState().premium.active;
  const info = await Purchases.restorePurchases();
  const premium = toPremium(info);
  useStore.getState().setPremium(premium);
  return premium.active;
}

/** Ouvre la gestion des abonnements de l'App Store / Google Play. */
export async function manageSubscription(): Promise<void> {
  if (isDemoMode) {
    useStore.getState().setPremium({ active: false, trial: false });
    return;
  }
  await Purchases.showManageSubscriptions();
}

/** Lie les achats au compte (si l'utilisateur crée un compte). */
export async function linkPurchasesToUser(userId: string | null): Promise<void> {
  if (isDemoMode || !configured) return;
  try {
    if (userId) await Purchases.logIn(userId);
    else await Purchases.logOut();
  } catch {
    // Sans gravité : les achats restent liés à l'appareil.
  }
}

/** Identifiant (pseudonyme) de l'utilisateur chez RevenueCat, vérifié côté serveur. */
export async function getAppUserId(): Promise<string | null> {
  if (isDemoMode || !configured) return null;
  try {
    return await Purchases.getAppUserID();
  } catch {
    return null;
  }
}

/** Économie de l'annuel par rapport à 12 mois au tarif mensuel, en %. */
export function annualSavings(plans: Plan[]): number | null {
  const annual = plans.find((p) => p.id === 'annual');
  const monthly = plans.find((p) => p.id === 'monthly');
  if (!annual || !monthly || monthly.amount <= 0) return null;
  return Math.round((1 - annual.amount / (monthly.amount * 12)) * 100);
}
