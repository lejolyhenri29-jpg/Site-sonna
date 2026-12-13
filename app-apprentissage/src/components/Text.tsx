/**
 * Texte de l'app : applique la bonne police, la couleur du thème et la
 * taille choisie dans les réglages. On n'utilise jamais <Text> directement.
 */
import { Text, type TextProps, type TextStyle } from 'react-native';

import { useTheme } from '@/theme';

type Variant = 'hero' | 'title' | 'heading' | 'body' | 'small' | 'tiny';
type Weight = 'regular' | 'medium' | 'semibold' | 'bold' | 'display';

export type TProps = TextProps & {
  variant?: Variant;
  weight?: Weight;
  color?: string;
  muted?: boolean;
  faint?: boolean;
  center?: boolean;
};

export function T({ variant = 'body', weight, color, muted, faint, center, style, ...rest }: TProps) {
  const theme = useTheme();
  const isDisplay = variant === 'hero' || variant === 'title' || variant === 'heading';
  const w = weight ?? (isDisplay ? 'display' : 'regular');
  const fontFamily =
    w === 'display'
      ? variant === 'heading'
        ? theme.fonts.displayBold
        : theme.fonts.display
      : { regular: theme.fonts.body, medium: theme.fonts.medium, semibold: theme.fonts.semibold, bold: theme.fonts.bold }[w];
  const fontSize = theme.size(variant);
  const base: TextStyle = {
    fontFamily,
    fontSize,
    lineHeight: Math.round(fontSize * (isDisplay ? 1.15 : 1.45)),
    color: color ?? (faint ? theme.colors.textFaint : muted ? theme.colors.textMuted : theme.colors.text),
    textAlign: center ? 'center' : undefined,
    letterSpacing: isDisplay ? -0.4 : 0,
  };
  return <Text {...rest} style={[base, style]} />;
}
