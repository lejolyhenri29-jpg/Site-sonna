/** Écran de fin de leçon : récompenses, action du jour, sources, suite. */
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { Button } from '@/components/Button';
import { Confetti } from '@/components/Confetti';
import { Icon } from '@/components/Icon';
import { Mascot } from '@/components/Mascot';
import { Tap } from '@/components/Pressable';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { T } from '@/components/Text';
import type { Lesson } from '@/content';
import { BADGES } from '@/lib/gamification';
import { todayActionText } from '@/lib/plan';
import { haptic } from '@/services/haptics';
import { scheduleUseTodayReminder } from '@/services/notifications';
import { useStore, type LessonOutcome } from '@/store';
import { alpha, useTheme } from '@/theme';
import { useCountUp } from '@/visuals/common';

type Props = {
  lesson: Lesson;
  outcome: LessonOutcome;
  accent: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  onPremium: () => void;
};

export function EndScreen({ lesson, outcome, accent, primaryLabel, onPrimary, secondaryLabel, onSecondary, onPremium }: Props) {
  const theme = useTheme();
  const { t } = useTranslation();
  const goals = useStore((s) => s.profile.goals);
  const premium = useStore((s) => s.premium.active);
  const actionDone = useStore((s) => !!s.progress.actions[lesson.id]);
  const markAction = useStore((s) => s.markAction);
  const [reminderSet, setReminderSet] = useState(false);
  const xp = useCountUp(outcome.xp, true, 1000);
  const enter = (i: number) => (theme.reduceMotion ? undefined : FadeInDown.delay(150 + i * 120).duration(400));

  useEffect(() => {
    haptic('success');
  }, []);

  const streakLine =
    outcome.streakEvent === 'started'
      ? t('end.streakStarted')
      : outcome.streakEvent === 'extended'
        ? t('end.streakExtended', { count: outcome.streak })
        : outcome.streakEvent === 'saved-by-freeze'
          ? t('end.streakSaved')
          : null;

  const lines = [
    streakLine,
    outcome.earnedFreeze ? t('end.freezeEarned') : null,
    outcome.goalReached ? t('end.goalReached') : null,
    outcome.levelUp ? t('end.levelUp', { level: outcome.levelUp }) : null,
  ].filter((l): l is string => !!l);

  async function remind() {
    if (!premium) return onPremium();
    const ok = await scheduleUseTodayReminder(lesson.id);
    if (ok) {
      haptic('success');
      setReminderSet(true);
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <View style={{ alignItems: 'center', gap: 8, marginTop: 12 }}>
          <Mascot size={120} mood="cheer" color={accent} />
          <T variant="title" center accessibilityRole="header">
            {t('end.title')}
          </T>
          <Animated.View entering={theme.reduceMotion ? undefined : ZoomIn.delay(200).springify()}>
            <T variant="hero" color={accent} center accessibilityLabel={t('end.xpEarned', { count: outcome.xp })}>
              {t('end.xpEarned', { count: xp })}
            </T>
          </Animated.View>
          {outcome.total > 0 ? (
            <T muted center>
              {outcome.perfect ? t('end.perfect') : t('end.score', { correct: outcome.correct, total: outcome.total })}
            </T>
          ) : null}
        </View>

        {lines.length > 0 ? (
          <Animated.View entering={enter(0)}>
            <Surface style={{ gap: 8 }}>
              {lines.map((l) => (
                <T key={l} weight="semibold">
                  {l}
                </T>
              ))}
            </Surface>
          </Animated.View>
        ) : null}

        {outcome.badges.length > 0 ? (
          <Animated.View entering={enter(1)}>
            <Surface style={{ gap: 10, backgroundColor: alpha(accent, 0.12) }}>
              <T variant="heading">{t('end.newBadge')}</T>
              {outcome.badges.map((id) => (
                <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <T style={{ fontSize: 30, lineHeight: 38 }}>{BADGES.find((b) => b.id === id)?.icon}</T>
                  <T weight="bold">{t(`badges.${id}`)}</T>
                </View>
              ))}
            </Surface>
          </Animated.View>
        ) : null}

        {/* L'action à tester aujourd'hui : le cœur de la promesse « apprendre pour agir ». */}
        <Animated.View entering={enter(2)}>
          <Surface style={{ gap: 12, borderWidth: 2, borderColor: alpha(accent, 0.5) }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name="target" color={accent} />
              <T variant="heading">{t('end.useToday')}</T>
            </View>
            <T>{todayActionText(lesson, goals)}</T>
            <Tap
              onPress={() => markAction(lesson.id)}
              disabled={actionDone}
              hapticKind="success"
              accessibilityRole="checkbox"
              accessibilityState={{ checked: actionDone }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 }}
            >
              <View style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: actionDone ? theme.colors.good : theme.colors.border, backgroundColor: actionDone ? theme.colors.good : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                {actionDone ? <Icon name="check" size={18} color="#FFFFFF" strokeWidth={3} /> : null}
              </View>
              <T weight="semibold">{actionDone ? t('end.useTodayChecked') : t('end.useTodayDone')}</T>
            </Tap>
            {!actionDone ? (
              <Button
                small
                variant="secondary"
                icon={reminderSet ? 'check' : 'bell'}
                label={reminderSet ? t('end.reminderSet') : t('end.remindMe')}
                disabled={reminderSet}
                iconRight={premium ? undefined : 'lock'}
                onPress={remind}
              />
            ) : null}
          </Surface>
        </Animated.View>

        {lesson.disclaimer ? (
          <View style={{ flexDirection: 'row', gap: 8, padding: 14, borderRadius: 16, backgroundColor: theme.colors.surfaceAlt }}>
            <Icon name="info" size={18} color={theme.colors.textMuted} />
            <T variant="small" muted style={{ flex: 1 }}>
              <T variant="small" weight="bold" muted>
                {t('lesson.disclaimer')} :{' '}
              </T>
              {lesson.disclaimer}
            </T>
          </View>
        ) : null}

        <View style={{ gap: 6 }}>
          <T variant="small" weight="bold" muted>
            {t('end.sources')}
          </T>
          {lesson.sources.map((s) =>
            s.url ? (
              <Tap key={s.label} onPress={() => Linking.openURL(s.url!)} hapticKind={null} accessibilityRole="link" style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                <Icon name="link" size={14} color={theme.colors.textMuted} />
                <T variant="small" muted style={{ flex: 1, textDecorationLine: 'underline' }}>
                  {s.label}
                </T>
              </Tap>
            ) : (
              <T key={s.label} variant="small" muted>
                · {s.label}
              </T>
            ),
          )}
        </View>

        <View style={{ gap: 10 }}>
          <Button label={primaryLabel} iconRight="arrowRight" color={accent} onPress={onPrimary} />
          {secondaryLabel && onSecondary ? <Button label={secondaryLabel} variant="ghost" onPress={onSecondary} /> : null}
        </View>
      </Screen>
      {theme.reduceMotion ? null : <Confetti trigger={1} />}
    </View>
  );
}
