/**
 * Accueil : « que faire aujourd'hui ? » en un coup d'œil.
 * Série de jours, objectif du jour, leçon du jour, révisions, mon parcours.
 */
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Mascot } from '@/components/Mascot';
import { PathCard } from '@/components/PathCard';
import { ProgressRing } from '@/components/ProgressRing';
import { Tap } from '@/components/Pressable';
import { Screen } from '@/components/Screen';
import { StreakPill } from '@/components/StreakPill';
import { Surface } from '@/components/Surface';
import { T } from '@/components/Text';
import { getLesson, getPath, getPaths } from '@/content';
import { dayKey } from '@/lib/dates';
import { dailyGoalXp, isActiveToday, visibleStreak } from '@/lib/gamification';
import { rankPaths } from '@/lib/plan';
import { countDue } from '@/lib/srs';
import { useStore, useTodayXp } from '@/store';
import { alpha, useTheme } from '@/theme';

function greetingKey(hour: number) {
  if (hour < 12) return 'home.morning';
  if (hour < 18) return 'home.afternoon';
  return 'home.evening';
}

export default function Home() {
  const theme = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const profile = useStore((s) => s.profile);
  const progress = useStore((s) => s.progress);
  const resume = useStore((s) => s.resume);
  const ensureDailyLesson = useStore((s) => s.ensureDailyLesson);
  const todayXp = useTodayXp();
  const [today, setToday] = useState(dayKey());
  const [dailyId, setDailyId] = useState<string | undefined>(() => {
    const d = useStore.getState().daily;
    return d?.day === dayKey() ? d.lessonId : undefined;
  });

  // À chaque retour sur l'accueil : nouvelle journée ? nouvelle leçon du jour.
  useFocusEffect(
    useCallback(() => {
      setToday(dayKey());
      setDailyId(ensureDailyLesson());
    }, [ensureDailyLesson]),
  );

  const paths = getPaths();
  const ranked = useMemo(() => rankPaths(paths, profile.goals, profile.interests), [paths, profile.goals, profile.interests]);
  const goal = dailyGoalXp(profile.dailyMinutes);
  const streakDays = visibleStreak(progress.streak, today);
  const activeToday = isActiveToday(progress.streak, today);
  const due = countDue(Object.values(progress.srs), today);
  const daily = dailyId ? getLesson(dailyId) : undefined;
  const dailyDone = !!(dailyId && progress.completed[dailyId]);
  const dailyPath = daily ? getPath(daily.pathId) : undefined;
  const dailyColor = theme.color(dailyPath?.color);
  const enter = (i: number) => (theme.reduceMotion ? undefined : FadeInDown.delay(i * 80).duration(400));

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <T variant="title" accessibilityRole="header">
          {t(greetingKey(new Date().getHours()))} 👋
        </T>
        <StreakPill days={streakDays} activeToday={activeToday} freezes={progress.streak.freezes} />
      </View>

      {/* Objectif du jour */}
      <Animated.View entering={enter(0)}>
        <Surface style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <ProgressRing progress={todayXp / goal} size={72} stroke={8} label={t('home.dailyGoal')}>
            <Icon name="target" size={26} color={todayXp >= goal ? theme.colors.good : theme.colors.brand} />
          </ProgressRing>
          <View style={{ flex: 1, gap: 2 }}>
            <T weight="bold">{t('home.dailyGoal')}</T>
            <T muted>{todayXp >= goal ? t('home.dailyGoalDone') : t('home.xpToday', { current: todayXp, goal })}</T>
          </View>
        </Surface>
      </Animated.View>

      {/* Leçon du jour */}
      <Animated.View entering={enter(1)}>
        {daily ? (
          <Tap
            onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: daily.id } })}
            accessibilityLabel={`${t('home.todayLesson')} : ${daily.title}`}
            style={{ borderRadius: theme.radius.xl, overflow: 'hidden', backgroundColor: dailyColor, padding: 20, gap: 14 }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
              <View style={{ flex: 1, gap: 6 }}>
                <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: alpha('#FFFFFF', 0.22) }}>
                  <T variant="tiny" weight="bold" color="#FFFFFF">
                    {(dailyDone ? t('home.todayDone') : t('home.todayLesson')).toUpperCase()}
                  </T>
                </View>
                <T variant="title" color="#FFFFFF">
                  {daily.title}
                </T>
                <T color={alpha('#FFFFFF', 0.9)}>{daily.subtitle}</T>
              </View>
              <Mascot size={86} color="#FFFFFF" mood={dailyDone ? 'cheer' : 'happy'} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <T variant="small" weight="semibold" color={alpha('#FFFFFF', 0.9)}>
                {dailyPath?.icon} {dailyPath?.title} · {t('common.minutes', { count: daily.minutes })}
              </T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, backgroundColor: '#FFFFFF' }}>
                <Icon name={dailyDone ? 'refresh' : 'play'} size={16} color={dailyColor} filled={!dailyDone} />
                <T variant="small" weight="bold" color={dailyColor}>
                  {dailyDone ? t('common.retry') : resume[daily.id] ? t('common.continue') : t('common.start')}
                </T>
              </View>
            </View>
          </Tap>
        ) : (
          <Surface style={{ alignItems: 'center', gap: 10 }}>
            <Mascot size={90} mood="cheer" />
            <T center weight="semibold">
              {t('home.allDone')}
            </T>
          </Surface>
        )}
        {dailyDone ? (
          <T variant="small" muted center style={{ marginTop: 8 }}>
            {t('home.todayDoneBody')}
          </T>
        ) : null}
      </Animated.View>

      {/* Révisions */}
      <Animated.View entering={enter(2)}>
        <Surface style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: alpha(theme.colors.flame, 0.14), alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="review" size={26} color={theme.colors.flame} />
          </View>
          <View style={{ flex: 1 }}>
            <T weight="bold">{t('home.reviews')}</T>
            <T variant="small" muted>
              {due > 0 ? t('home.reviewsDue', { count: due }) : t('home.reviewsNone')}
            </T>
          </View>
          {due > 0 ? <Button small label={t('common.start')} onPress={() => router.push('/review-session')} color={theme.colors.flame} /> : null}
        </Surface>
      </Animated.View>

      {/* Mon parcours */}
      <Animated.View entering={enter(3)} style={{ gap: 10 }}>
        <T variant="heading">{t('home.myPath')}</T>
        {ranked.slice(0, 2).map((p) => (
          <PathCard key={p.id} path={p} />
        ))}
      </Animated.View>
    </Screen>
  );
}
