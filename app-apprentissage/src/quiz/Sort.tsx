/**
 * « Classe les étiquettes » : glisser chaque étiquette dans la bonne
 * catégorie, OU la toucher puis toucher la catégorie (accessible, sans geste précis).
 */
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { Tap } from '@/components/Pressable';
import { T } from '@/components/Text';
import type { QuizOf } from '@/content';
import { shuffle } from '@/lib/srs';
import { haptic } from '@/services/haptics';
import { alpha, useTheme } from '@/theme';

import { Feedback } from './Feedback';
import type { QuizProps } from './types';

type Zone = { id: string; x: number; y: number; w: number; h: number };
type Measurable = { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void };

function DraggableLabel({ label, selected, accent, onTap, onDrop }: { label: string; selected: boolean; accent: string; onTap: () => void; onDrop: (x: number, y: number) => void }) {
  const theme = useTheme();
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const lifted = useSharedValue(0);
  const pan = usePanGesture({
    runOnJS: true,
    minDistance: 6,
    onActivate: () => {
      lifted.value = withSpring(1);
      haptic('tap');
    },
    onUpdate: (e) => {
      tx.value = e.translationX;
      ty.value = e.translationY;
    },
    onDeactivate: (e) => {
      onDrop(e.absoluteX, e.absoluteY);
      tx.value = withSpring(0);
      ty.value = withSpring(0);
      lifted.value = withSpring(0);
    },
  });
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: 1 + lifted.value * 0.08 }],
    zIndex: lifted.value > 0 ? 10 : 1,
    shadowOpacity: lifted.value * 0.25,
  }));
  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[{ shadowColor: '#000', shadowRadius: 10, shadowOffset: { width: 0, height: 6 } }, style]}>
        <Tap
          onPress={onTap}
          hapticKind="select"
          accessibilityState={{ selected }}
          accessibilityLabel={label}
          style={{
            paddingHorizontal: 14,
            paddingVertical: 12,
            borderRadius: 14,
            borderWidth: 2,
            borderColor: selected ? accent : theme.colors.border,
            backgroundColor: selected ? alpha(accent, 0.15) : theme.colors.surface,
          }}
        >
          <T weight="semibold">{label}</T>
        </Tap>
      </Animated.View>
    </GestureDetector>
  );
}

export function Sort({ quiz, accent, onAnswer, willRetry }: QuizProps<QuizOf<'sort'>>) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [items] = useState(() => shuffle(quiz.items));
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<boolean | null>(null);
  const zones = useRef<Record<string, Zone>>({});
  const zoneViews = useRef<Record<string, Measurable | null>>({});

  const measureZones = () => {
    for (const c of quiz.categories) {
      zoneViews.current[c.id]?.measureInWindow((x, y, w, h) => {
        zones.current[c.id] = { id: c.id, x, y, w, h };
      });
    }
  };

  const place = (label: string, categoryId: string) => {
    const next = { ...placed, [label]: categoryId };
    setPlaced(next);
    setSelected(null);
    haptic('select');
    if (Object.keys(next).length === quiz.items.length) {
      const ok = quiz.items.every((i) => next[i.label] === i.category);
      setResult(ok);
      haptic(ok ? 'success' : 'error');
      onAnswer(ok);
    }
  };

  const drop = (label: string, x: number, y: number) => {
    const hit = Object.values(zones.current).find((z) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h);
    if (hit) place(label, hit.id);
  };

  const answered = result !== null;
  const pool = items.filter((i) => !placed[i.label]);

  return (
    <View style={{ gap: 12 }} onLayout={measureZones}>
      <T variant="heading" accessibilityRole="header">
        {quiz.question}
      </T>
      {!answered ? (
        <T variant="small" muted>
          {t('quiz.sortHint')}
        </T>
      ) : null}
      {pool.length > 0 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, minHeight: 52 }} accessibilityLabel={t('quiz.remaining', { count: pool.length })}>
          {pool.map((item) => (
            <DraggableLabel
              key={item.label}
              label={item.label}
              accent={accent}
              selected={selected === item.label}
              onTap={() => setSelected(selected === item.label ? null : item.label)}
              onDrop={(x, y) => drop(item.label, x, y)}
            />
          ))}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {quiz.categories.map((c) => {
          const inside = items.filter((i) => placed[i.label] === c.id);
          return (
            <View
              key={c.id}
              style={{ flex: 1 }}
              ref={(r) => {
                zoneViews.current[c.id] = r as unknown as Measurable | null;
              }}
              onLayout={measureZones}
            >
            <Tap
              disabled={!selected || answered}
              hapticKind={null}
              onPress={() => selected && place(selected, c.id)}
              accessibilityLabel={selected ? t('quiz.sortPlace', { label: selected, category: c.label }) : c.label}
              scaleTo={0.99}
              style={{
                flexGrow: 1,
                minHeight: 150,
                padding: 10,
                gap: 6,
                borderRadius: 18,
                borderWidth: 2,
                borderStyle: 'dashed',
                borderColor: selected ? accent : theme.colors.border,
                backgroundColor: alpha(accent, selected ? 0.12 : 0.05),
                opacity: 1,
              }}
            >
              <T variant="small" weight="bold" center color={accent}>
                {c.label}
              </T>
              {inside.map((i) => {
                const good = answered && i.category === c.id;
                const bad = answered && !good;
                return (
                  <View
                    key={i.label}
                    style={{
                      paddingHorizontal: 8,
                      paddingVertical: 6,
                      borderRadius: 10,
                      backgroundColor: good ? theme.colors.goodSoft : bad ? theme.colors.badSoft : theme.colors.surface,
                      borderWidth: 1.5,
                      borderColor: good ? theme.colors.good : bad ? theme.colors.bad : theme.colors.border,
                    }}
                  >
                    <T variant="small" weight="semibold">
                      {i.label}
                    </T>
                  </View>
                );
              })}
            </Tap>
            </View>
          );
        })}
      </View>
      {answered ? <Feedback correct={!!result} explanation={quiz.explanation} willRetry={willRetry} /> : null}
    </View>
  );
}
