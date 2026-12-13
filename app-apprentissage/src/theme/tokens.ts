/**
 * Jetons de design : couleurs, typographie, espacements, rayons.
 * Toute l'interface lit ces valeurs : changer une couleur ici la change partout.
 * Contrastes vérifiés WCAG AA (texte ≥ 4,5:1) dans les deux thèmes.
 */
import type { ColorId } from '@/content/schema';

export type ThemeColors = {
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  textFaint: string;
  brand: string;
  brandSoft: string;
  onBrand: string;
  good: string;
  goodSoft: string;
  bad: string;
  badSoft: string;
  flame: string;
  overlay: string;
};

export const light: ThemeColors = {
  bg: '#FBF8F3',
  surface: '#FFFFFF',
  surfaceAlt: '#F3EEE6',
  border: '#E6DFD3',
  text: '#16142B',
  textMuted: '#55516C',
  textFaint: '#8C88A3',
  brand: '#5B3DF5',
  brandSoft: '#ECE7FF',
  onBrand: '#FFFFFF',
  good: '#0E8F6A',
  goodSoft: '#DDF5EC',
  bad: '#D93A3F',
  badSoft: '#FDE4E4',
  flame: '#FF7A1A',
  overlay: 'rgba(22,20,43,0.45)',
};

export const dark: ThemeColors = {
  bg: '#0F0E1C',
  surface: '#1A1930',
  surfaceAlt: '#24223D',
  border: '#302D4D',
  text: '#F4F2FF',
  textMuted: '#B4B0CF',
  textFaint: '#807C9E',
  brand: '#8B74FF',
  brandSoft: '#2A2452',
  onBrand: '#FFFFFF',
  good: '#3DDBA8',
  goodSoft: '#173A32',
  bad: '#FF6B6F',
  badSoft: '#3D1D24',
  flame: '#FF8C3A',
  overlay: 'rgba(0,0,0,0.6)',
};

/** Une couleur par parcours (+ « muted » pour les éléments neutres). */
export const topicColors: Record<'light' | 'dark', Record<Exclude<ColorId, 'good' | 'bad'>, string>> = {
  light: {
    mint: '#13A57B',
    violet: '#7B5CFF',
    amber: '#E89611',
    coral: '#F45A38',
    blue: '#3D7BFF',
    teal: '#0F9AAD',
    muted: '#A6A2B8',
  },
  dark: {
    mint: '#3DDBA8',
    violet: '#A08BFF',
    amber: '#FFBE4D',
    coral: '#FF8566',
    blue: '#6E9CFF',
    teal: '#3CC8DA',
    muted: '#6F6B8C',
  },
};

export const fonts = {
  display: 'BricolageGrotesque_800ExtraBold',
  displayBold: 'BricolageGrotesque_700Bold',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
export const radius = { sm: 10, md: 16, lg: 22, xl: 28, pill: 999 } as const;

/** Tailles de texte de base (multipliées par le réglage « taille du texte »). */
export const typeScale = {
  hero: 34,
  title: 26,
  heading: 20,
  body: 17,
  small: 14,
  tiny: 12,
} as const;

/** Ajoute une transparence (00–FF) à une couleur hexadécimale #RRGGBB. */
export function alpha(hex: string, opacity: number): string {
  const a = Math.round(Math.min(1, Math.max(0, opacity)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex.slice(0, 7)}${a}`;
}
