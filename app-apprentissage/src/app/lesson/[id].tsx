/**
 * Lecteur de leçon : une carte à la fois, comme des « stories ».
 * - Touche à droite pour avancer, à gauche pour revenir (ou boutons en bas).
 * - Un quiz raté revient à la fin de la leçon (une seule fois).
 * - La position est mémorisée : on reprend où on s'était arrêté.
 */
import { Redirect, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View, useWindowDimensions, type ScrollViewInstance } from 'react-native';
import Animated, { FadeIn, SlideInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Tap } from '@/components/Pressable';
import { MAX_WIDTH } from '@/components/Screen';
import { T } from '@/components/Text';
import { getLesson, getPath, type Card, type TextCard } from '@/content';
import { dayKey } from '@/lib/dates';
import { canOpenLesson, nextLessonInPath } from '@/lib/plan';
import { CardView } from '@/lesson/CardView';
import { EndScreen } from '@/lesson/EndScreen';
import { ExplainSheet } from '@/lesson/ExplainSheet';
import { track } from '@/services/analytics';
import { haptic } from '@/services/haptics';
import { rescheduleNotifications } from '@/services/notifications';
import { useStore, type LessonOutcome } from '@/store';
import { useTheme } from '@/theme';

type Slot = { card: Card; retry: boolean };

export default function LessonScreen() {
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const lesson = getLesson(id);
  const premium = useStore((s) => s.premium.active);
  const daily = useStore((s) => s.daily);
  const dailyLessonId = daily?.day === dayKey() ? daily.lessonId : undefined;

  if (!lesson) return <Redirect href="/" />;
  // La 1re leçon de l'onboarding est toujours offerte.
  if (from !== 'onboarding' && !canOpenLesson(lesson, { premium, dailyLessonId })) return <Redirect href="/paywall" />;
  return <Reader key={lesson.id} lessonId={lesson.id} fromOnboarding={from === 'onboarding'} />;
}

function Reader({ lessonId, fromOnboarding }: { lessonId: string; fromOnboarding: boolean }) {
  const lesson = getLesson(lessonId)!;
  const path = getPath(lesson.pathId);
  const theme = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const accent = theme.color(path?.color);

  const favorite = useStore((s) => s.progress.favorites.includes(lessonId));
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const setResume = useStore((s) => s.setResume);
  const finishLesson = useStore((s) => s.finishLesson);

  const [slots, setSlots] = useState<Slot[]>(() => lesson.cards.map((card) => ({ card, retry: false })));
  const [index, setIndex] = useState(() => {
    const saved = useStore.getState().resume[lessonId] ?? 0;
    return saved > 0 && saved < lesson.cards.length ? saved : 0;
  });
  const [answered, setAnswered] = useState<Record<number, boolean>>({});
  const results = useRef(new Map<string, boolean>());
  const [outcome, setOutcome] = useState<LessonOutcome | null>(null);
  const [explainFor, setExplainFor] = useState<TextCard | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    track('lesson_start', { lessonId });
  }, [lessonId]);

  // Mémorise la position (uniquement dans les cartes « normales »).
  useEffect(() => {
    if (!outcome && index < lesson.cards.length) setResume(lessonId, index);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [index, outcome, lesson.cards.length, lessonId, setResume]);

  const slot = slots[index];
  const isQuiz = slot.card.type === 'quiz';
  const canAdvance = !isQuiz || answered[index] !== undefined;
  const contentWidth = Math.min(width, MAX_WIDTH);

  function finish() {
    const quizzes = [...results.current.entries()].map(([cardId, firstTry]) => ({ cardId, firstTry }));
    const cardsRead = lesson.cards.filter((c) => c.type !== 'quiz').length;
    const result = finishLesson(lessonId, cardsRead, quizzes);
    track('lesson_done', { lessonId, xp: result.xp, perfect: result.perfect });
    setOutcome(result);
    void rescheduleNotifications();
  }

  function next() {
    if (!canAdvance) return;
    if (index >= slots.length - 1) return finish();
    haptic('select');
    setIndex(index + 1);
  }

  function prev() {
    if (index === 0) return;
    haptic('select');
    setIndex(index - 1);
  }

  function onAnswer(correct: boolean) {
    const s = slots[index];
    setAnswered((a) => ({ ...a, [index]: correct }));
    if (s.card.type !== 'quiz') return;
    // On note uniquement la 1re tentative (pour les XP et la répétition espacée).
    if (!s.retry) results.current.set(s.card.id, correct);
    if (!correct && !s.retry) setSlots((list) => [...list, { card: s.card, retry: true }]);
  }

  if (outcome) {
    const state = useStore.getState();
    const nextId = path ? nextLessonInPath(path, state.progress.completed) : undefined;
    const nextLesson = nextId ? getLesson(nextId) : undefined;
    const dailyId = state.daily?.day === dayKey() ? state.daily.lessonId : undefined;
    const nextLocked = nextLesson ? !canOpenLesson(nextLesson, { premium: state.premium.active, dailyLessonId: dailyId }) : false;
    const goHome = () => router.replace('/');

    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <EndScreen
          lesson={lesson}
          outcome={outcome}
          accent={accent}
          primaryLabel={fromOnboarding ? t('common.continue') : nextLesson ? `${t('end.next')} : ${nextLesson.title}` : t('end.home')}
          onPrimary={() => {
            if (fromOnboarding) router.replace({ pathname: '/paywall', params: { from: 'onboarding' } });
            else if (!nextLesson) goHome();
            else if (nextLocked) router.push('/paywall');
            else router.replace({ pathname: '/lesson/[id]', params: { id: nextLesson.id } });
          }}
          secondaryLabel={!fromOnboarding && nextLesson ? t('end.home') : undefined}
          onSecondary={goHome}
          onPremium={() => router.push('/paywall')}
        />
      </>
    );
  }

  const textCard = slot.card.type === 'intro' || slot.card.type === 'concept' || slot.card.type === 'example' ? slot.card : null;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.bg }}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Barre du haut : fermer, progression, favori */}
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Tap onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} accessibilityLabel={t('lesson.quit')} accessibilityHint={t('lesson.quitConfirm')} style={{ padding: 6 }}>
            <Icon name="close" color={theme.colors.textMuted} />
          </Tap>
          <View
            style={{ flex: 1, flexDirection: 'row', gap: 4 }}
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={t('lesson.progress', { current: index + 1, total: slots.length })}
            accessibilityValue={{ min: 0, max: slots.length, now: index + 1 }}
          >
            {slots.map((s, i) => (
              <View key={i} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: i <= index ? accent : theme.colors.border, opacity: s.retry && i > index ? 0.5 : 1 }} />
            ))}
          </View>
          <Tap onPress={() => toggleFavorite(lessonId)} accessibilityLabel={favorite ? t('lesson.unfavorite') : t('lesson.favorite')} accessibilityState={{ selected: favorite }} style={{ padding: 6 }}>
            <Icon name="heart" filled={favorite} color={favorite ? accent : theme.colors.textMuted} />
          </Tap>
        </View>
        <T variant="tiny" weight="semibold" color={accent} numberOfLines={1}>
          {path?.icon} {path?.title} · {lesson.title}
        </T>
      </View>

      {/* Carte */}
      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', padding: 20, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        <Animated.View key={index} entering={theme.reduceMotion ? FadeIn.duration(150) : SlideInRight.duration(260)} style={{ flexGrow: 1 }}>
          {isQuiz ? (
            <CardView card={slot.card} accent={accent} active onAnswer={onAnswer} willRetry={!slot.retry} />
          ) : (
            // Zones de tap invisibles : 30 % gauche = retour, le reste = suivant.
            <Pressable
              accessible={false}
              style={{ flexGrow: 1 }}
              onPress={(e) => (e.nativeEvent.locationX < contentWidth * 0.3 ? prev() : next())}
            >
              <CardView card={slot.card} accent={accent} active />
            </Pressable>
          )}
        </Animated.View>
      </ScrollView>

      {/* Barre du bas */}
      <View style={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 12, paddingTop: 8, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', gap: 8 }}>
        {textCard && slot.card.type !== 'intro' ? (
          <Button small variant="ghost" icon="sparkle" color={accent} label={t('lesson.explain')} onPress={() => setExplainFor(textCard)} />
        ) : null}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {index > 0 ? (
            <Tap onPress={prev} accessibilityLabel={t('common.back')} style={{ width: 56, height: 56, borderRadius: 28, borderWidth: 1.5, borderColor: theme.colors.border, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="arrowLeft" color={theme.colors.text} />
            </Tap>
          ) : null}
          <Button
            style={{ flex: 1 }}
            color={accent}
            disabled={!canAdvance}
            label={index >= slots.length - 1 ? t('common.done') : t('common.continue')}
            iconRight="arrowRight"
            onPress={next}
          />
        </View>
        {index === 0 ? (
          <T variant="tiny" faint center>
            {t('lesson.tapHint')}
          </T>
        ) : null}
      </View>

      <ExplainSheet visible={!!explainFor} onClose={() => setExplainFor(null)} card={explainFor} lessonId={lessonId} accent={accent} />
    </View>
  );
}
