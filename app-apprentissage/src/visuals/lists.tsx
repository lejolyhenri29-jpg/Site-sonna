/** Visuels « listes » : check-list, grille d'icônes, citation. */
import { View } from 'react-native';
import Animated, { FadeInDown, FadeInRight, ZoomIn } from 'react-native-reanimated';

import { Icon } from '@/components/Icon';
import { T } from '@/components/Text';
import type { VisualOf } from '@/content';
import { alpha, useTheme } from '@/theme';

import type { VisualCommonProps } from './common';

export function Checklist({ v, accent }: { v: VisualOf<'checklist'> } & VisualCommonProps) {
  const theme = useTheme();
  return (
    <View style={{ gap: 8 }}>
      {v.items.map((item, i) => {
        const tone = item.tone ?? 'good';
        const color = tone === 'good' ? theme.colors.good : tone === 'bad' ? theme.colors.bad : accent;
        return (
          <Animated.View
            key={item.text + i}
            entering={theme.reduceMotion ? undefined : FadeInRight.delay(120 + i * 130).duration(380)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, backgroundColor: alpha(color, 0.1) }}
          >
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
              {tone === 'neutral' ? (
                <T weight="bold" color="#FFFFFF" variant="small">
                  {i + 1}
                </T>
              ) : (
                <Icon name={tone === 'good' ? 'check' : 'close'} size={16} color="#FFFFFF" strokeWidth={3} />
              )}
            </View>
            <T weight="semibold" style={{ flex: 1 }}>
              {item.text}
            </T>
          </Animated.View>
        );
      })}
    </View>
  );
}

export function IconGrid({ v, accent }: { v: VisualOf<'iconGrid'> } & VisualCommonProps) {
  const theme = useTheme();
  const cols = v.columns ?? Math.min(3, v.items.length);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
      {v.items.map((item, i) => (
        <Animated.View
          key={item.label + i}
          entering={theme.reduceMotion ? undefined : ZoomIn.delay(100 + i * 110).springify().damping(14)}
          style={{
            width: `${100 / cols - 3}%`,
            minWidth: 0,
            alignItems: 'center',
            gap: 6,
            paddingVertical: 14,
            paddingHorizontal: 6,
            borderRadius: 16,
            backgroundColor: alpha(accent, 0.1),
          }}
        >
          <T style={{ fontSize: cols > 4 ? 22 : 30, lineHeight: cols > 4 ? 28 : 38 }} weight="display" color={accent}>
            {item.icon}
          </T>
          <T variant={cols > 4 ? 'tiny' : 'small'} weight="semibold" center>
            {item.label}
          </T>
        </Animated.View>
      ))}
    </View>
  );
}

export function Quote({ v, accent }: { v: VisualOf<'quote'> } & VisualCommonProps) {
  const theme = useTheme();
  return (
    <Animated.View
      entering={theme.reduceMotion ? undefined : FadeInDown.duration(500)}
      style={{ padding: 20, borderRadius: 20, backgroundColor: alpha(accent, 0.1), borderLeftWidth: 5, borderLeftColor: accent, gap: 10 }}
    >
      <T style={{ fontSize: 56, lineHeight: 40, height: 34 }} weight="display" color={accent}>
        “
      </T>
      <T variant="heading" style={{ fontStyle: 'italic' }}>
        {v.text}
      </T>
      <T variant="small" weight="semibold" muted>
        — {v.author}
        {v.source ? `, ${v.source}` : ''}
      </T>
    </Animated.View>
  );
}
