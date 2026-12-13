/**
 * Hook de thème : couleurs (clair/sombre), polices, taille du texte et
 * préférence « réduire les animations », selon les réglages et le système.
 */
import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import type { ColorId } from '@/content/schema';
import { useStore } from '@/store';

import { dark, fonts, light, radius, space, topicColors, typeScale, type ThemeColors } from './tokens';

export * from './tokens';

export type Theme = {
  dark: boolean;
  colors: ThemeColors;
  fonts: typeof fonts;
  space: typeof space;
  radius: typeof radius;
  /** Couleur d'un parcours / d'un élément de visuel. */
  color: (id: ColorId | undefined, fallback?: string) => string;
  /** Taille de police ajustée au réglage de l'utilisateur. */
  size: (key: keyof typeof typeScale) => number;
  reduceMotion: boolean;
};

export function useTheme(): Theme {
  const system = useColorScheme();
  const themeSetting = useStore((s) => s.settings.theme);
  const textScale = useStore((s) => s.settings.textScale);
  const motionSetting = useStore((s) => s.settings.reduceMotion);
  const systemReduceMotion = useReducedMotion();

  const isDark = themeSetting === 'system' ? system === 'dark' : themeSetting === 'dark';
  const reduceMotion = motionSetting === 'system' ? systemReduceMotion : motionSetting === 'on';

  return useMemo<Theme>(() => {
    const colors = isDark ? dark : light;
    const topics = topicColors[isDark ? 'dark' : 'light'];
    return {
      dark: isDark,
      colors,
      fonts,
      space,
      radius,
      color: (id, fallback) => {
        if (!id) return fallback ?? colors.brand;
        if (id === 'good') return colors.good;
        if (id === 'bad') return colors.bad;
        return topics[id];
      },
      size: (key) => Math.round(typeScale[key] * textScale),
      reduceMotion,
    };
  }, [isDark, textScale, reduceMotion]);
}
