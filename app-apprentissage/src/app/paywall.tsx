/**
 * Écran d'abonnement. Honnête et clair (règles App Store / Google Play) :
 * prix total visible, durée de l'essai, date du prélèvement, restauration,
 * liens vers les conditions et la confidentialité, fermeture toujours visible.
 */
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Linking, Platform, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon, type IconName } from '@/components/Icon';
import { Mascot } from '@/components/Mascot';
import { Tap } from '@/components/Pressable';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { BRAND } from '@/config/brand';
import { track } from '@/services/analytics';
import { haptic } from '@/services/haptics';
import { rescheduleNotifications } from '@/services/notifications';
import { annualSavings, isDemoMode, loadPlans, purchase, restore, type Plan } from '@/services/purchases';
import { alpha, useTheme } from '@/theme';

function notify(message: string) {
  if (Platform.OS === 'web') globalThis.alert?.(message);
  else Alert.alert(BRAND.name, message);
}

const BENEFITS: { icon: IconName; key: string }[] = [
  { icon: 'book', key: 'paywall.benefit1' },
  { icon: 'sparkle', key: 'paywall.benefit2' },
  { icon: 'bell', key: 'paywall.benefit3' },
  { icon: 'check', key: 'paywall.benefit4' },
];

export default function Paywall() {
  const theme = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [selected, setSelected] = useState<Plan['id']>('annual');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    track('paywall_view', { from: from ?? 'app' });
    loadPlans()
      .then(setPlans)
      .catch(() => setPlans([]));
  }, [from]);

  const close = () => {
    if (from === 'onboarding' || !router.canGoBack()) router.replace('/');
    else router.back();
  };

  const plan = plans?.find((p) => p.id === selected) ?? plans?.[0];
  const savings = plans ? annualSavings(plans) : null;

  async function buy() {
    if (!plan || busy) return;
    setBusy(true);
    const result = await purchase(plan);
    setBusy(false);
    if (result === 'success') {
      haptic('success');
      if (plan.hasTrial) track('trial_start', { plan: plan.id });
      void rescheduleNotifications();
      notify(t('paywall.success'));
      close();
    } else if (result === 'error') {
      notify(t('paywall.error'));
    }
  }

  async function doRestore() {
    setBusy(true);
    try {
      const ok = await restore();
      notify(ok ? t('paywall.restored') : t('paywall.nothingToRestore'));
      if (ok) close();
    } catch {
      notify(t('paywall.error'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      <Screen>
        <Tap onPress={close} accessibilityLabel={t('common.close')} style={{ alignSelf: 'flex-end', padding: 8 }}>
          <Icon name="close" color={theme.colors.textMuted} />
        </Tap>

        <View style={{ alignItems: 'center', gap: 10 }}>
          <Mascot size={110} mood="cheer" />
          <T variant="title" center accessibilityRole="header">
            {t('paywall.title', { brand: BRAND.name })}
          </T>
          <T muted center>
            {t('paywall.subtitle')}
          </T>
        </View>

        <View style={{ gap: 12 }}>
          {BENEFITS.map((b) => (
            <View key={b.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: alpha(theme.colors.brand, 0.12), alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={b.icon} size={20} color={theme.colors.brand} />
              </View>
              <T weight="semibold" style={{ flex: 1 }}>
                {t(b.key)}
              </T>
            </View>
          ))}
        </View>

        {/* Frise de l'essai : la transparence rassure (et évite les remboursements). */}
        {plan?.hasTrial ? (
          <View style={{ padding: 16, borderRadius: theme.radius.lg, backgroundColor: theme.colors.surfaceAlt, gap: 12 }}>
            {[
              ['paywall.timelineToday', 'paywall.timelineTodayBody', 'sparkle'],
              ['paywall.timelineDay5', 'paywall.timelineDay5Body', 'bell'],
              ['paywall.timelineDay7', 'paywall.timelineDay7Body', 'check'],
            ].map(([title, body, icon], i) => (
              <View key={title} style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ alignItems: 'center' }}>
                  <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: i === 0 ? theme.colors.brand : theme.colors.border, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={icon as IconName} size={16} color={i === 0 ? '#FFFFFF' : theme.colors.textMuted} />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <T weight="bold">{t(title)}</T>
                  <T variant="small" muted>
                    {t(body)}
                  </T>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {plans === null ? (
          <ActivityIndicator color={theme.colors.brand} />
        ) : plans.length === 0 ? (
          <T muted center>
            {t('paywall.unavailable')}
          </T>
        ) : (
          <View style={{ gap: 10 }} accessibilityRole="radiogroup">
            {plans.map((p) => {
              const active = p.id === plan?.id;
              return (
                <Tap
                  key={p.id}
                  onPress={() => setSelected(p.id)}
                  hapticKind="select"
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  style={{ padding: 16, borderRadius: theme.radius.lg, borderWidth: 2, borderColor: active ? theme.colors.brand : theme.colors.border, backgroundColor: active ? alpha(theme.colors.brand, 0.08) : theme.colors.surface, flexDirection: 'row', alignItems: 'center', gap: 12 }}
                >
                  <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: active ? theme.colors.brand : theme.colors.border, alignItems: 'center', justifyContent: 'center' }}>
                    {active ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: theme.colors.brand }} /> : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <T weight="bold">{p.id === 'annual' ? t('paywall.annual') : t('paywall.monthly')}</T>
                      {p.hasTrial ? (
                        <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, backgroundColor: theme.colors.brand }}>
                          <T variant="tiny" weight="bold" color="#FFFFFF">
                            {t('paywall.trialBadge')}
                          </T>
                        </View>
                      ) : null}
                    </View>
                    {p.id === 'annual' && p.pricePerMonth ? (
                      <T variant="small" muted>
                        {t('paywall.perMonth', { price: p.pricePerMonth })}
                      </T>
                    ) : null}
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <T weight="bold">{p.price}</T>
                    {p.id === 'annual' && savings ? (
                      <T variant="tiny" weight="bold" color={theme.colors.good}>
                        {t('paywall.save', { percent: savings })}
                      </T>
                    ) : null}
                  </View>
                </Tap>
              );
            })}
          </View>
        )}

        {plan ? (
          <View style={{ gap: 8 }}>
            <Button label={plan.hasTrial ? t('paywall.ctaTrial') : t('paywall.cta')} onPress={buy} loading={busy} disabled={busy} />
            <T variant="small" muted center>
              {plan.id === 'annual' ? t('paywall.afterTrial', { price: plan.price }) : t('paywall.afterMonthly', { price: plan.price })}
            </T>
          </View>
        ) : null}

        {isDemoMode ? (
          <T variant="tiny" faint center>
            {t('paywall.demo')}
          </T>
        ) : null}

        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 20, flexWrap: 'wrap' }}>
          <Tap onPress={doRestore} hapticKind={null} accessibilityRole="link">
            <T variant="small" muted style={{ textDecorationLine: 'underline' }}>
              {t('paywall.restore')}
            </T>
          </Tap>
          <Tap onPress={() => Linking.openURL(BRAND.termsUrl)} hapticKind={null} accessibilityRole="link">
            <T variant="small" muted style={{ textDecorationLine: 'underline' }}>
              {t('paywall.terms')}
            </T>
          </Tap>
          <Tap onPress={() => Linking.openURL(BRAND.privacyUrl)} hapticKind={null} accessibilityRole="link">
            <T variant="small" muted style={{ textDecorationLine: 'underline' }}>
              {t('paywall.privacy')}
            </T>
          </Tap>
        </View>
      </Screen>
    </View>
  );
}
