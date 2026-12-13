/**
 * Onboarding en 7 écrans (~60 s) : accueil, objectifs, sujets, temps,
 * rappel, construction du plan, plan personnalisé → 1re leçon offerte.
 */
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInRight, FadeOutLeft } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { Icon } from '@/components/Icon';
import { Mascot } from '@/components/Mascot';
import { ProgressBar } from '@/components/ProgressBar';
import { Tap } from '@/components/Pressable';
import { MAX_WIDTH } from '@/components/Screen';
import { T } from '@/components/Text';
import { BRAND } from '@/config/brand';
import { GOAL_IDS, getPaths, type GoalId } from '@/content';
import type { DailyMinutes } from '@/lib/gamification';
import { rankPaths } from '@/lib/plan';
import { track } from '@/services/analytics';
import { haptic } from '@/services/haptics';
import { requestNotificationPermission, rescheduleNotifications } from '@/services/notifications';
import { useStore } from '@/store';
import { alpha, useTheme } from '@/theme';

const GOAL_EMOJI: Record<GoalId, string> = { money: '💶', mind: '🧠', calm: '🌿', career: '🎓', ai: '✨', curious: '🔭' };
const STEPS = ['welcome', 'goals', 'interests', 'time', 'reminder', 'building', 'plan'] as const;
type Step = (typeof STEPS)[number];
const REMINDER_HOURS = [8, 12, 18, 21];

export default function Onboarding() {
  const theme = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const completeOnboarding = useStore((s) => s.completeOnboarding);
  const paths = getPaths();

  const [step, setStep] = useState<Step>('welcome');
  const [goals, setGoals] = useState<GoalId[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [minutes, setMinutes] = useState<DailyMinutes>(10);
  const [reminderHour, setReminderHour] = useState<number | null>(19);
  const [buildStep, setBuildStep] = useState(0);

  const index = STEPS.indexOf(step);
  const next = () => setStep(STEPS[Math.min(index + 1, STEPS.length - 1)]);
  const back = () => setStep(STEPS[Math.max(index - 1, 0)]);
  const ranked = useMemo(() => rankPaths(paths, goals, interests), [paths, goals, interests]);

  // Écran « Sépi prépare ton parcours » : 3 petites étapes animées.
  useEffect(() => {
    if (step !== 'building') return;
    const timers = [700, 1400, 2100].map((ms, i) => setTimeout(() => setBuildStep(i + 1), ms));
    const done = setTimeout(() => {
      haptic('success');
      setStep('plan');
    }, 2700);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(done);
    };
  }, [step]);

  const toggle = <K extends string>(list: K[], value: K, set: (v: K[]) => void) => set(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);

  const finish = () => {
    completeOnboarding({ goals, interests, dailyMinutes: minutes, reminder: reminderHour === null ? null : { hour: reminderHour, minute: 0 } });
    rescheduleNotifications();
    track('onboarding_done', { minutes, goals: goals.join(',') });
    const first = ranked[0]?.lessons[0] ?? paths[0].lessons[0];
    router.replace({ pathname: '/lesson/[id]', params: { id: first, from: 'onboarding' } });
  };

  const chooseReminder = async (hour: number | null) => {
    setReminderHour(hour);
    if (hour !== null && Platform.OS !== 'web') await requestNotificationPermission();
    next();
  };

  const enter = theme.reduceMotion ? undefined : FadeInRight.duration(320);
  const exit = theme.reduceMotion ? undefined : FadeOutLeft.duration(200);
  const showHeader = step !== 'welcome' && step !== 'building';

  let body: React.ReactNode = null;
  let footer: React.ReactNode = null;

  switch (step) {
    case 'welcome':
      body = (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 24 }}>
          <Mascot size={170} mood="happy" />
          <Animated.View entering={theme.reduceMotion ? undefined : FadeInDown.delay(200)} style={{ gap: 12 }}>
            <T variant="hero" center>
              {t('onboarding.welcomeTitle')}
            </T>
            <T center muted>
              {t('onboarding.welcomeBody')}
            </T>
          </Animated.View>
        </View>
      );
      footer = <Button label={t('onboarding.welcomeCta')} onPress={next} iconRight="arrowRight" />;
      break;
    case 'goals':
      body = (
        <View style={{ gap: 10 }}>
          <T variant="title">{t('onboarding.goalTitle')}</T>
          <T muted>{t('onboarding.goalHint')}</T>
          {GOAL_IDS.map((g) => (
            <Chip key={g} full emoji={GOAL_EMOJI[g]} label={t(`goals.${g}`)} selected={goals.includes(g)} onPress={() => toggle(goals, g, setGoals)} />
          ))}
        </View>
      );
      footer = <Button label={t('common.continue')} onPress={next} disabled={goals.length === 0} />;
      break;
    case 'interests':
      body = (
        <View style={{ gap: 10 }}>
          <T variant="title">{t('onboarding.interestTitle')}</T>
          <T muted>{t('onboarding.interestHint')}</T>
          {paths.map((p) => (
            <Chip key={p.id} full emoji={p.icon} label={p.title} color={theme.color(p.color)} selected={interests.includes(p.id)} onPress={() => toggle(interests, p.id, setInterests)} />
          ))}
        </View>
      );
      footer = <Button label={t('common.continue')} onPress={next} disabled={interests.length < 2} />;
      break;
    case 'time':
      body = (
        <View style={{ gap: 10 }}>
          <T variant="title">{t('onboarding.timeTitle')}</T>
          <T muted>{t('onboarding.timeHint')}</T>
          {([5, 10, 15] as DailyMinutes[]).map((m) => (
            <Chip key={m} full emoji={m === 5 ? '☕' : m === 10 ? '⚡' : '🚀'} label={t(`onboarding.time${m}`)} selected={minutes === m} onPress={() => setMinutes(m)} />
          ))}
        </View>
      );
      footer = <Button label={t('common.continue')} onPress={next} />;
      break;
    case 'reminder':
      body = (
        <View style={{ gap: 14 }}>
          <View style={{ alignItems: 'center' }}>
            <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: theme.colors.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="bell" size={44} color={theme.colors.brand} />
            </View>
          </View>
          <T variant="title" center>
            {t('onboarding.reminderTitle')}
          </T>
          <T muted center>
            {t('onboarding.reminderHint')}
          </T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            {[...REMINDER_HOURS, 19].sort((a, b) => a - b).map((h) => (
              <Chip key={h} label={`${h} h`} selected={reminderHour === h} onPress={() => setReminderHour(h)} />
            ))}
          </View>
        </View>
      );
      footer = (
        <View style={{ gap: 10 }}>
          <Button label={t('onboarding.reminderAllow')} icon="bell" onPress={() => chooseReminder(reminderHour ?? 19)} />
          <Button label={t('onboarding.reminderNone')} variant="ghost" onPress={() => chooseReminder(null)} />
        </View>
      );
      break;
    case 'building': {
      const stepsText = t('onboarding.buildingSteps', { returnObjects: true }) as string[];
      body = (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 24 }}>
          <Mascot size={140} mood="think" color={theme.color(ranked[0]?.color)} />
          <T variant="heading" center>
            {t('onboarding.buildingTitle', { mascot: BRAND.mascot })}
          </T>
          <View style={{ gap: 10, alignSelf: 'stretch', paddingHorizontal: 24 }}>
            {stepsText.map((s, i) => (
              <Animated.View key={s} entering={theme.reduceMotion ? undefined : FadeIn.delay(i * 700)} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: buildStep > i ? theme.colors.good : theme.colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
                  {buildStep > i ? <Icon name="check" size={16} color="#FFFFFF" strokeWidth={3} /> : null}
                </View>
                <T weight="semibold" muted={buildStep <= i}>
                  {s}
                </T>
              </Animated.View>
            ))}
          </View>
        </View>
      );
      break;
    }
    case 'plan':
      body = (
        <View style={{ gap: 14 }}>
          <View style={{ alignItems: 'center' }}>
            <Mascot size={110} mood="cheer" color={theme.color(ranked[0]?.color)} />
          </View>
          <T variant="title" center>
            {t('onboarding.planTitle')}
          </T>
          <T center muted>
            {t('onboarding.planBody', { path: ranked[0]?.title })}
          </T>
          {ranked.slice(0, 3).map((p, i) => {
            const color = theme.color(p.color);
            return (
              <Animated.View
                key={p.id}
                entering={theme.reduceMotion ? undefined : FadeInDown.delay(150 + i * 150)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 18, backgroundColor: alpha(color, i === 0 ? 0.18 : 0.08), borderWidth: i === 0 ? 2 : 0, borderColor: color }}
              >
                <T style={{ fontSize: 28, lineHeight: 34 }}>{p.icon}</T>
                <View style={{ flex: 1 }}>
                  <T weight="bold">{p.title}</T>
                  <T variant="small" muted>
                    {p.subtitle}
                  </T>
                </View>
                <T variant="tiny" weight="bold" color={color}>
                  {i + 1}
                </T>
              </Animated.View>
            );
          })}
        </View>
      );
      footer = <Button label={t('onboarding.planCta')} onPress={finish} iconRight="play" color={theme.color(ranked[0]?.color)} />;
      break;
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.bg, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }}>
      <View style={{ flex: 1, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: 20 }}>
        {showHeader ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, height: 44 }}>
            <Tap onPress={back} accessibilityLabel={t('common.back')} style={{ padding: 6 }}>
              <Icon name="arrowLeft" color={theme.colors.textMuted} />
            </Tap>
            <View style={{ flex: 1 }}>
              <ProgressBar progress={index / (STEPS.length - 1)} />
            </View>
            {step !== 'plan' && step !== 'goals' ? (
              <Tap onPress={next} accessibilityLabel={t('common.skip')} style={{ padding: 6 }}>
                <T variant="small" weight="semibold" muted>
                  {t('common.skip')}
                </T>
              </Tap>
            ) : (
              <View style={{ width: 40 }} />
            )}
          </View>
        ) : null}
        <Animated.ScrollView key={step} entering={enter} exiting={exit} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, paddingVertical: 16 }}>
          {body}
        </Animated.ScrollView>
        {footer ? <View style={{ paddingTop: 8 }}>{footer}</View> : null}
      </View>
    </View>
  );
}
