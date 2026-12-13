/**
 * « Remets dans l'ordre » : on touche les éléments dans l'ordre voulu.
 * Avec un lecteur d'écran actif, on propose à la place une liste avec des
 * boutons Monter / Descendre (aucun geste précis nécessaire).
 */
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Tap } from '@/components/Pressable';
import { T } from '@/components/Text';
import type { QuizOf } from '@/content';
import { shuffle } from '@/lib/srs';
import { haptic } from '@/services/haptics';
import { alpha, useTheme } from '@/theme';

import { Feedback } from './Feedback';
import type { QuizProps } from './types';

function shuffled(items: string[]): string[] {
  if (items.length < 2) return items;
  let out = shuffle(items);
  for (let i = 0; i < 5 && out.every((x, k) => x === items[k]); i++) out = shuffle(items);
  return out;
}

export function Order({ quiz, accent, onAnswer, willRetry }: QuizProps<QuizOf<'order'>>) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [pool] = useState(() => shuffled(quiz.items));
  const [picked, setPicked] = useState<string[]>([]);
  const [list, setList] = useState(pool);
  const [result, setResult] = useState<boolean | null>(null);
  const [screenReader, setScreenReader] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then(setScreenReader);
  }, []);

  const check = (order: string[]) => {
    const ok = order.every((x, i) => x === quiz.items[i]);
    setResult(ok);
    haptic(ok ? 'success' : 'error');
    onAnswer(ok);
  };

  const layout = theme.reduceMotion ? undefined : LinearTransition.springify().damping(18);
  const answered = result !== null;

  const row = (label: string, i: number, extra?: React.ReactNode) => {
    const good = answered && quiz.items[i] === label;
    const bad = answered && !good;
    return (
      <Animated.View
        key={label}
        layout={layout}
        entering={theme.reduceMotion ? undefined : FadeIn}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          padding: 12,
          minHeight: 52,
          borderRadius: 14,
          backgroundColor: good ? theme.colors.goodSoft : bad ? theme.colors.badSoft : alpha(accent, 0.12),
          borderWidth: 2,
          borderColor: good ? theme.colors.good : bad ? theme.colors.bad : alpha(accent, 0.4),
        }}
      >
        <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: good ? theme.colors.good : bad ? theme.colors.bad : accent, alignItems: 'center', justifyContent: 'center' }}>
          <T weight="bold" color="#FFFFFF" variant="small">
            {i + 1}
          </T>
        </View>
        <T weight="semibold" style={{ flex: 1 }}>
          {label}
        </T>
        {extra}
      </Animated.View>
    );
  };

  if (screenReader) {
    const move = (i: number, dir: -1 | 1) => {
      const j = i + dir;
      if (j < 0 || j >= list.length) return;
      const next = [...list];
      [next[i], next[j]] = [next[j], next[i]];
      setList(next);
    };
    return (
      <View style={{ gap: 10 }}>
        <T variant="heading" accessibilityRole="header">
          {quiz.question}
        </T>
        <T variant="small" muted>
          {t('quiz.orderA11y')}
        </T>
        {list.map((label, i) =>
          row(
            label,
            i,
            !answered ? (
              <View style={{ flexDirection: 'row' }}>
                <Tap onPress={() => move(i, -1)} accessibilityLabel={t('quiz.moveUp', { label })} style={{ padding: 8 }} disabled={i === 0}>
                  <Icon name="up" size={20} color={accent} />
                </Tap>
                <Tap onPress={() => move(i, 1)} accessibilityLabel={t('quiz.moveDown', { label })} style={{ padding: 8 }} disabled={i === list.length - 1}>
                  <Icon name="down" size={20} color={accent} />
                </Tap>
              </View>
            ) : null,
          ),
        )}
        {!answered ? <Button label={t('quiz.check')} onPress={() => check(list)} color={accent} /> : null}
        {answered ? <Feedback correct={!!result} explanation={quiz.explanation} willRetry={willRetry} /> : null}
      </View>
    );
  }

  const remaining = pool.filter((p) => !picked.includes(p));
  const display = answered && !result ? quiz.items : picked;
  return (
    <View style={{ gap: 10 }}>
      <T variant="heading" accessibilityRole="header">
        {quiz.question}
      </T>
      <T variant="small" muted>
        {t('quiz.orderHint')}
      </T>
      <View style={{ gap: 8 }}>{display.map((label, i) => row(label, i))}</View>
      {remaining.length > 0 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 4 }}>
          {remaining.map((label) => (
            <Animated.View key={label} layout={layout}>
              <Tap
                hapticKind="select"
                onPress={() => {
                  const next = [...picked, label];
                  setPicked(next);
                  if (next.length === quiz.items.length) check(next);
                }}
                accessibilityLabel={label}
                style={{ paddingHorizontal: 14, paddingVertical: 12, borderRadius: 14, borderWidth: 2, borderStyle: 'dashed', borderColor: alpha(accent, 0.6), backgroundColor: theme.colors.surface }}
              >
                <T weight="semibold">{label}</T>
              </Tap>
            </Animated.View>
          ))}
        </View>
      ) : null}
      {picked.length > 0 && !answered ? (
        <Tap onPress={() => setPicked([])} style={{ flexDirection: 'row', gap: 6, alignItems: 'center', alignSelf: 'flex-start', padding: 6 }} accessibilityLabel={t('quiz.reset')}>
          <Icon name="refresh" size={16} color={theme.colors.textMuted} />
          <T variant="small" muted weight="semibold">
            {t('quiz.reset')}
          </T>
        </Tap>
      ) : null}
      {answered ? <Feedback correct={!!result} explanation={quiz.explanation} willRetry={willRetry} /> : null}
    </View>
  );
}
