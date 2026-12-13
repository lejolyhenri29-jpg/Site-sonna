/**
 * Outils partagés par les visuels : animation d'entrée, formatage des
 * nombres, curseur accessible pour les visuels interactifs.
 */
import { useEffect, useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { Easing, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';

import { T } from '@/components/Text';
import { haptic } from '@/services/haptics';
import { alpha, useTheme } from '@/theme';

export type VisualCommonProps = { accent: string; active: boolean };

/** Valeur animée de 0 à 1 quand la carte devient visible (immédiate si animations réduites). */
export function useEntrance(active: boolean, duration = 900, delay = 0): SharedValue<number> {
  const { reduceMotion } = useTheme();
  const p = useSharedValue(reduceMotion ? 1 : 0);
  useEffect(() => {
    if (reduceMotion) {
      p.value = 1;
      return;
    }
    if (active) {
      p.value = 0;
      p.value = withDelay(delay, withTiming(1, { duration, easing: Easing.out(Easing.cubic) }));
    }
  }, [active, reduceMotion, duration, delay, p]);
  return p;
}

/** Compteur qui défile jusqu'à la valeur (côté JS, pour pouvoir afficher du texte). */
export function useCountUp(target: number, active: boolean, duration = 900): number {
  const { reduceMotion } = useTheme();
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (reduceMotion || !active) return;
    let frame = 0;
    const start = Date.now();
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / duration);
      setValue(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, active, duration, reduceMotion]);
  if (reduceMotion) return target;
  return active ? value : 0;
}

const nf = (decimals: number) => new Intl.NumberFormat('fr-BE', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export function formatNumber(value: number, format: 'number' | 'percent' | 'euro' = 'number', unit?: string, decimals?: number): string {
  const d = decimals ?? (Number.isInteger(value) ? 0 : 1);
  const n = nf(d).format(value);
  if (format === 'euro') return `${n} €`;
  if (format === 'percent') return `${n} %`;
  return unit ? `${n}${unit.startsWith(' ') ? unit : ` ${unit}`}` : n;
}

/**
 * Curseur glissable, utilisable aussi avec VoiceOver/TalkBack
 * (balayer vers le haut / le bas pour changer la valeur).
 */
export function Slider({ value, min, max, step = 1, onChange, color, label }: { value: number; min: number; max: number; step?: number; onChange: (v: number) => void; color: string; label: string }) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(1);
  const set = (x: number) => {
    const ratio = Math.max(0, Math.min(1, x / width));
    const v = Math.round((min + ratio * (max - min)) / step) * step;
    if (v !== value) {
      haptic('select');
      onChange(v);
    }
  };
  const pan = usePanGesture({
    runOnJS: true,
    minDistance: 0,
    onActivate: (e) => set(e.x),
    onUpdate: (e) => set(e.x),
  });
  const ratio = (value - min) / (max - min);
  return (
    <GestureDetector gesture={pan}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min, max, now: value }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => {
          const next = e.nativeEvent.actionName === 'increment' ? Math.min(max, value + step) : Math.max(min, value - step);
          onChange(next);
        }}
        onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width || 1)}
        style={{ height: 44, justifyContent: 'center' }}
      >
        <View pointerEvents="none" style={{ height: 8, borderRadius: 4, backgroundColor: alpha(color, 0.2) }}>
          <View style={{ width: `${ratio * 100}%`, height: 8, borderRadius: 4, backgroundColor: color }} />
        </View>
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: `${ratio * 100}%`,
            marginLeft: -14,
            width: 28,
            height: 28,
            borderRadius: 14,
            backgroundColor: colors.surface,
            borderWidth: 4,
            borderColor: color,
            shadowColor: '#000',
            shadowOpacity: 0.15,
            shadowRadius: 4,
            shadowOffset: { width: 0, height: 2 },
            elevation: 3,
          }}
        />
      </View>
    </GestureDetector>
  );
}

/** Légende : pastille de couleur + texte. */
export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
      {items.map((it) => (
        <View key={it.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: it.color }} />
          <T variant="small" muted>
            {it.label}
          </T>
        </View>
      ))}
    </View>
  );
}
