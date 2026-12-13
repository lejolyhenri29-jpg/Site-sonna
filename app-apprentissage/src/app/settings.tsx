/** Réglages : apparence, apprentissage, compte, confidentialité. */
import Constants from 'expo-constants';
import { Stack, useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Switch, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { confirm } from '@/components/Confirm';
import { Icon } from '@/components/Icon';
import { Tap } from '@/components/Pressable';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { T } from '@/components/Text';
import { BRAND } from '@/config/brand';
import { LANGUAGE_NAMES, SUPPORTED_LANGUAGES, type LanguageSetting } from '@/i18n';
import type { DailyMinutes } from '@/lib/gamification';
import { requestNotificationPermission, rescheduleNotifications } from '@/services/notifications';
import { manageSubscription, restore } from '@/services/purchases';
import { accountsEnabled, deleteAccount, sendLoginCode, signOut, syncProgress, verifyLoginCode } from '@/services/supabase';
import { useStore } from '@/store';
import { alpha, useTheme } from '@/theme';
import { Slider } from '@/visuals/common';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <T variant="small" weight="bold" muted style={{ textTransform: 'uppercase', letterSpacing: 0.8, marginLeft: 4 }}>
        {title}
      </T>
      <Surface style={{ gap: 16 }}>{children}</Surface>
    </View>
  );
}

/** Rangée de choix exclusifs (segmented control). */
function Segmented<V extends string | number>({ label, value, options, onChange }: { label: string; value: V; options: { value: V; label: string }[]; onChange: (v: V) => void }) {
  const theme = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <T weight="semibold">{label}</T>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, padding: 4, borderRadius: 14, backgroundColor: theme.colors.surfaceAlt }}>
        {options.map((o) => {
          const active = o.value === value;
          return (
            <Tap
              key={String(o.value)}
              onPress={() => onChange(o.value)}
              hapticKind="select"
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              style={{ flexGrow: 1, minHeight: 40, paddingHorizontal: 10, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: active ? theme.colors.surface : 'transparent', borderWidth: active ? 1 : 0, borderColor: theme.colors.border }}
            >
              <T variant="small" weight={active ? 'bold' : 'medium'} color={active ? theme.colors.brand : theme.colors.textMuted}>
                {o.label}
              </T>
            </Tap>
          );
        })}
      </View>
    </View>
  );
}

function Toggle({ label, body, value, onChange }: { label: string; body?: string; value: boolean; onChange: (v: boolean) => void }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ flex: 1 }}>
        <T weight="semibold">{label}</T>
        {body ? (
          <T variant="small" muted>
            {body}
          </T>
        ) : null}
      </View>
      <Switch value={value} onValueChange={onChange} accessibilityLabel={label} trackColor={{ true: theme.colors.brand, false: theme.colors.border }} thumbColor="#FFFFFF" />
    </View>
  );
}

function LinkRow({ label, icon, onPress, danger }: { label: string; icon: 'link' | 'info' | 'refresh' | 'close'; onPress: () => void; danger?: boolean }) {
  const theme = useTheme();
  const color = danger ? theme.colors.bad : theme.colors.text;
  return (
    <Tap onPress={onPress} hapticKind={null} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 32 }}>
      <Icon name={icon} size={18} color={danger ? color : theme.colors.textMuted} />
      <T weight="semibold" color={color} style={{ flex: 1 }}>
        {label}
      </T>
      <Icon name="chevronRight" size={16} color={theme.colors.textFaint} />
    </Tap>
  );
}

function Account() {
  const theme = useTheme();
  const { t } = useTranslation();
  const account = useStore((s) => s.account);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!accountsEnabled) return <T muted>{t('settings.accountUnavailable')}</T>;

  const run = async (fn: () => Promise<unknown>, success?: string) => {
    setBusy(true);
    setMessage(null);
    try {
      await fn();
      if (success) setMessage(success);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const input = {
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 50,
    color: theme.colors.text,
    fontFamily: theme.fonts.body,
    fontSize: 16,
    backgroundColor: theme.colors.bg,
  } as const;

  if (account.userId) {
    return (
      <View style={{ gap: 12 }}>
        <T weight="semibold">{t('settings.signedInAs', { email: account.email ?? '' })}</T>
        <Button small variant="secondary" icon="refresh" label={t('settings.syncNow')} loading={busy} onPress={() => run(syncProgress, t('settings.synced'))} />
        <Button small variant="ghost" label={t('settings.signOut')} onPress={() => run(signOut)} />
        <Button
          small
          variant="danger"
          label={t('settings.deleteAccount')}
          onPress={async () => {
            if (await confirm(t('settings.deleteAccount'), t('settings.deleteConfirm'), t('settings.deleteAccount'), t('common.cancel'))) run(deleteAccount);
          }}
        />
        {message ? (
          <T variant="small" muted>
            {message}
          </T>
        ) : null}
      </View>
    );
  }

  return (
    <View style={{ gap: 12 }}>
      <T variant="small" muted>
        {t('settings.accountBody')}
      </T>
      {step === 'email' ? (
        <>
          <TextInput value={email} onChangeText={setEmail} placeholder={t('settings.email')} placeholderTextColor={theme.colors.textFaint} autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress" accessibilityLabel={t('settings.email')} style={input} />
          <Button small label={t('settings.sendLink')} loading={busy} disabled={!/^\S+@\S+\.\S+$/.test(email)} onPress={() => run(async () => { await sendLoginCode(email.trim()); setStep('code'); })} />
        </>
      ) : (
        <>
          <TextInput value={code} onChangeText={setCode} placeholder={t('settings.code')} placeholderTextColor={theme.colors.textFaint} keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={8} accessibilityLabel={t('settings.code')} style={input} />
          <Button small label={t('settings.verify')} loading={busy} disabled={code.length < 6} onPress={() => run(() => verifyLoginCode(email.trim(), code.trim()))} />
          <Button small variant="ghost" label={t('common.back')} onPress={() => setStep('email')} />
        </>
      )}
      {message ? (
        <T variant="small" muted>
          {message}
        </T>
      ) : null}
    </View>
  );
}

export default function Settings() {
  const theme = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const settings = useStore((s) => s.settings);
  const profile = useStore((s) => s.profile);
  const premium = useStore((s) => s.premium.active);
  const updateSettings = useStore((s) => s.updateSettings);
  const updateProfile = useStore((s) => s.updateProfile);
  const resetProgress = useStore((s) => s.resetProgress);
  const [restoreMsg, setRestoreMsg] = useState<string | null>(null);

  async function setReminder(hour: number | null) {
    if (hour !== null && !(await requestNotificationPermission())) hour = null;
    updateProfile({ reminder: hour === null ? null : { hour, minute: 0 } });
    void rescheduleNotifications();
  }

  return (
    <Screen keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Tap onPress={() => (router.canGoBack() ? router.back() : router.replace('/profile'))} accessibilityLabel={t('common.back')} style={{ padding: 8, marginLeft: -8 }}>
          <Icon name="arrowLeft" color={theme.colors.text} />
        </Tap>
        <T variant="title" accessibilityRole="header">
          {t('settings.title')}
        </T>
      </View>

      <Section title={t('settings.appearance')}>
        <Segmented
          label={t('settings.theme')}
          value={settings.theme}
          onChange={(theme) => updateSettings({ theme })}
          options={[
            { value: 'system', label: t('settings.themeSystem') },
            { value: 'light', label: t('settings.themeLight') },
            { value: 'dark', label: t('settings.themeDark') },
          ]}
        />
        <View style={{ gap: 4 }}>
          <T weight="semibold">{t('settings.textSize')}</T>
          <Slider value={Math.round(settings.textScale * 100)} min={90} max={140} step={10} color={theme.colors.brand} label={t('settings.textSize')} onChange={(v) => updateSettings({ textScale: v / 100 })} />
          <T muted>Aa — {Math.round(settings.textScale * 100)} %</T>
        </View>
        <Segmented
          label={t('settings.reduceMotion')}
          value={settings.reduceMotion}
          onChange={(reduceMotion) => updateSettings({ reduceMotion })}
          options={[
            { value: 'system', label: t('settings.motionSystem') },
            { value: 'on', label: t('settings.motionOn') },
            { value: 'off', label: t('settings.motionOff') },
          ]}
        />
        <Toggle label={t('settings.haptics')} value={settings.haptics} onChange={(haptics) => updateSettings({ haptics })} />
      </Section>

      <Section title={t('settings.learning')}>
        <Segmented<DailyMinutes>
          label={t('settings.dailyGoal')}
          value={profile.dailyMinutes}
          onChange={(dailyMinutes) => updateProfile({ dailyMinutes })}
          options={[5, 10, 15].map((m) => ({ value: m as DailyMinutes, label: t('common.minutes', { count: m }) }))}
        />
        <Segmented<number>
          label={t('settings.reminder')}
          value={profile.reminder?.hour ?? -1}
          onChange={(h) => setReminder(h < 0 ? null : h)}
          options={[{ value: -1, label: t('settings.reminderOff') }, ...[8, 12, 18, 19, 21].map((h) => ({ value: h, label: `${h} h` }))]}
        />
        <Segmented<LanguageSetting>
          label={t('settings.language')}
          value={settings.language}
          onChange={(language) => updateSettings({ language })}
          options={[{ value: 'auto', label: t('settings.languageAuto') }, ...SUPPORTED_LANGUAGES.map((l) => ({ value: l, label: LANGUAGE_NAMES[l] }))]}
        />
      </Section>

      <Section title={t('profile.premium')}>
        {premium ? (
          <LinkRow label={t('profile.manageSub')} icon="link" onPress={() => manageSubscription()} />
        ) : (
          <Button small icon="sparkle" label={t('profile.premiumCta')} onPress={() => router.push('/paywall')} />
        )}
        <LinkRow
          label={t('profile.restore')}
          icon="refresh"
          onPress={async () => {
            try {
              setRestoreMsg((await restore()) ? t('paywall.restored') : t('paywall.nothingToRestore'));
            } catch {
              setRestoreMsg(t('paywall.error'));
            }
          }}
        />
        {restoreMsg ? (
          <T variant="small" muted>
            {restoreMsg}
          </T>
        ) : null}
      </Section>

      <Section title={t('settings.account')}>
        <Account />
      </Section>

      <Section title={t('settings.privacy')}>
        <Toggle label={t('settings.analytics')} body={t('settings.analyticsBody')} value={settings.analytics} onChange={(analytics) => updateSettings({ analytics })} />
        <LinkRow label={t('settings.privacyPolicy')} icon="link" onPress={() => Linking.openURL(BRAND.privacyUrl)} />
        <LinkRow label={t('settings.terms')} icon="link" onPress={() => Linking.openURL(BRAND.termsUrl)} />
        <LinkRow label={t('settings.contact')} icon="info" onPress={() => Linking.openURL(`mailto:${BRAND.supportEmail}`)} />
        <LinkRow
          label={t('settings.resetProgress')}
          icon="close"
          danger
          onPress={async () => {
            if (await confirm(t('settings.resetProgress'), t('settings.resetConfirm'), t('settings.resetProgress'), t('common.cancel'))) resetProgress();
          }}
        />
      </Section>

      <View style={{ alignItems: 'center', gap: 4, paddingVertical: 8 }}>
        <View style={{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: 99, backgroundColor: alpha(theme.colors.brand, 0.1) }}>
          <T variant="small" weight="bold" color={theme.colors.brand}>
            {BRAND.name}
          </T>
        </View>
        <T variant="tiny" faint>
          {t('settings.version', { version: Constants.expoConfig?.version ?? '1.0.0' })}
        </T>
      </View>
    </Screen>
  );
}
