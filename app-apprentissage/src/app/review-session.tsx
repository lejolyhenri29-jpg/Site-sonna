/**
 * Séance de révision : les quiz des notions « dues » aujourd'hui (max 10),
 * dans un ordre mélangé. Bonne réponse = la notion monte d'un niveau.
 */
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import Animated, { FadeIn, SlideInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Confetti } from '@/components/Confetti';
import { Icon } from '@/components/Icon';
import { Mascot } from '@/components/Mascot';
import { ProgressBar } from '@/components/ProgressBar';
import { Tap } from '@/components/Pressable';
import { MAX_WIDTH } from '@/components/Screen';
import { T } from '@/components/Text';
import { getLesson, getPath, type QuizCard } from '@/content';
import { dayKey } from '@/lib/dates';
import { dueItems, shuffle } from '@/lib/srs';
import { track } from '@/services/analytics';
import { rescheduleNotifications } from '@/services/notifications';
import { useStore } from '@/store';
import { QuizView } from '@/quiz';
import { useTheme } from '@/theme';

type Item = { id: string; lessonId: string; card: QuizCard };

function buildSession(): Item[] {
  const items = dueItems(Object.values(useStore.getState().progress.srs), dayKey());
  const list: Item[] = [];
  for (const it of items) {
    const card = getLesson(it.lessonId)?.cards.find((c) => c.id === it.cardId);
    if (card?.type === 'quiz') list.push({ id: it.id, lessonId: it.lessonId, card });
  }
  return shuffle(list);
}

export default function ReviewSession() {
  const theme = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const answerReview = useStore((s) => s.answerReview);
  const finishReview = useStore((s) => s.finishReview);
  const [items] = useState(buildSession);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/review'));

  function onAnswer(ok: boolean) {
    setAnswer(ok);
    answerReview(items[index].id, ok);
    if (ok) setCorrect((c) => c + 1);
  }

  function next() {
    if (index >= items.length - 1) {
      finishReview();
      track('review_done', { total: items.length, correct });
      void rescheduleNotifications();
      setDone(true);
      return;
    }
    setAnswer(null);
    setIndex(index + 1);
  }

  if (done || items.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.bg, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 }}>
        <Stack.Screen options={{ headerShown: false }} />
        <Mascot size={140} mood={items.length ? 'cheer' : 'sleep'} />
        <T variant="title" center accessibilityRole="header">
          {items.length ? t('review.sessionDone') : t('review.empty')}
        </T>
        {items.length ? (
          <T muted center>
            {t('review.sessionScore', { correct, total: items.length })}
          </T>
        ) : (
          <T muted center>
            {t('review.emptyBody')}
          </T>
        )}
        <Button label={t('common.done')} onPress={close} style={{ alignSelf: 'stretch', maxWidth: 400, width: '100%' }} />
        {items.length && !theme.reduceMotion ? <Confetti trigger={1} /> : null}
      </View>
    );
  }

  const item = items[index];
  const lesson = getLesson(item.lessonId);
  const accent = theme.color(getPath(lesson?.pathId ?? '')?.color);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' }}>
        <Tap onPress={close} accessibilityLabel={t('common.close')} style={{ padding: 6 }}>
          <Icon name="close" color={theme.colors.textMuted} />
        </Tap>
        <View style={{ flex: 1 }}>
          <ProgressBar progress={(index + (answer !== null ? 1 : 0)) / items.length} color={accent} />
        </View>
        <T variant="small" weight="bold" muted>
          {index + 1}/{items.length}
        </T>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 12, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' }}>
        <T variant="tiny" weight="semibold" color={accent}>
          {t('review.fromLesson', { lesson: lesson?.title ?? '' })}
        </T>
        <Animated.View key={item.id} entering={theme.reduceMotion ? FadeIn : SlideInRight.duration(260)}>
          <QuizView quiz={item.card.quiz} accent={accent} onAnswer={onAnswer} />
        </Animated.View>
      </ScrollView>
      <View style={{ padding: 20, paddingBottom: insets.bottom + 12, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' }}>
        <Button label={t('common.continue')} iconRight="arrowRight" color={accent} disabled={answer === null} onPress={next} />
      </View>
    </View>
  );
}
