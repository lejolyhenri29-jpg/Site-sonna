/**
 * Sépi, la mascotte : une petite seiche qui « dessine » les idées avec son encre.
 * Dessinée entièrement en SVG (aucune image externe). Sa couleur change selon
 * le sujet, comme une vraie seiche change de couleur.
 *
 * Humeurs : happy (pupilles en W, typiques des seiches), cheer (yeux rieurs),
 * think (regarde en l'air), sleep (yeux fermés).
 */
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { alpha, useTheme } from '@/theme';

const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

export type MascotMood = 'happy' | 'cheer' | 'think' | 'sleep';

type Props = { size?: number; color?: string; mood?: MascotMood; animated?: boolean };

/** Mélange une couleur hex avec du blanc (amount 0–1). */
function lighten(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1, 7), 16);
  const mix = (c: number) => Math.round(c + (255 - c) * amount);
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

export function Mascot({ size = 120, color, mood = 'happy', animated = true }: Props) {
  const theme = useTheme();
  const body = color ?? theme.colors.brand;
  const fin = lighten(body, 0.45);
  const belly = lighten(body, 0.7);
  const ink = '#1B1636';
  const live = animated && !theme.reduceMotion;

  const float = useSharedValue(0);
  const blink = useSharedValue(1);

  useEffect(() => {
    if (!live) return;
    float.value = withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true);
    blink.value = withRepeat(
      withSequence(withDelay(2600, withTiming(0.1, { duration: 90 })), withTiming(1, { duration: 120 })),
      -1,
      false,
    );
  }, [live, float, blink]);

  const floatStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * float.value }, { rotate: `${(float.value - 0.5) * 3}deg` }] }));
  const eyeProps = useAnimatedProps(() => ({ ry: 11 * blink.value }));

  const openEyes = mood === 'happy' || mood === 'think';
  const lookY = mood === 'think' ? -3 : 1;

  return (
    <Animated.View style={[{ width: size, height: size * (140 / 120) }, floatStyle]} accessible={false}>
      <Svg width="100%" height="100%" viewBox="0 0 120 140">
        {/* Nageoire ondulée qui fait le tour du corps */}
        <Path
          d="M60 8c10 0 14 4 20 6s10 6 14 12 6 10 8 16-2 10 0 16 2 12-2 18-6 8-10 12-10 8-16 10-10 4-14 4-10-2-14-4-12-4-16-10-8-6-10-12-4-12-2-18-2-10 0-16 4-10 8-16 8-10 14-12 10-6 20-6z"
          fill={fin}
          opacity={0.9}
        />
        {/* Corps (manteau) */}
        <Path d="M60 16c22 0 34 18 34 42 0 25-14 40-34 40S26 83 26 58c0-24 12-42 34-42z" fill={body} />
        {/* Ventre clair */}
        <Ellipse cx={60} cy={76} rx={22} ry={18} fill={belly} opacity={0.55} />
        {/* Taches */}
        <Circle cx={46} cy={34} r={4} fill={ink} opacity={0.12} />
        <Circle cx={74} cy={30} r={3} fill={ink} opacity={0.12} />
        <Circle cx={80} cy={44} r={2.5} fill={ink} opacity={0.12} />
        <Circle cx={40} cy={46} r={2.5} fill={ink} opacity={0.12} />

        {/* Bras */}
        <G stroke={body} strokeWidth={7} strokeLinecap="round" fill="none">
          <Path d="M42 94c-4 8-10 12-14 18" />
          <Path d="M52 98c-2 10-4 16-8 24" />
          <Path d="M60 99c0 10 0 18 0 26" />
          <Path d="M68 98c2 10 4 16 8 24" />
          <Path d="M78 94c4 8 10 12 14 18" />
        </G>
        {/* Goutte d'encre (Sépi dessine avec son encre) */}
        <Path d="M92 116c0 3-2 5-4 5s-4-2-4-5c0-3 4-7 4-7s4 4 4 7z" fill={ink} opacity={0.85} />

        {/* Yeux */}
        {openEyes ? (
          <G>
            <AnimatedEllipse cx={46} cy={60} rx={11} animatedProps={eyeProps} fill="#FFFFFF" />
            <AnimatedEllipse cx={74} cy={60} rx={11} animatedProps={eyeProps} fill="#FFFFFF" />
            {/* Pupilles en W, signature des seiches */}
            <Path d={`M40 ${60 + lookY}q3 5 6 0q3 5 6 0`} stroke={ink} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Path d={`M68 ${60 + lookY}q3 5 6 0q3 5 6 0`} stroke={ink} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Circle cx={50} cy={56} r={2} fill="#FFFFFF" />
            <Circle cx={78} cy={56} r={2} fill="#FFFFFF" />
          </G>
        ) : mood === 'cheer' ? (
          <G stroke={ink} strokeWidth={3.5} strokeLinecap="round" fill="none">
            <Path d="M38 62q8-10 16 0" />
            <Path d="M66 62q8-10 16 0" />
          </G>
        ) : (
          <G stroke={ink} strokeWidth={3} strokeLinecap="round" fill="none">
            <Path d="M38 61q8 5 16 0" />
            <Path d="M66 61q8 5 16 0" />
          </G>
        )}
        {/* Joues */}
        <Ellipse cx={36} cy={74} rx={5} ry={3} fill="#FF8FA3" opacity={0.55} />
        <Ellipse cx={84} cy={74} rx={5} ry={3} fill="#FF8FA3" opacity={0.55} />
        {/* Bouche */}
        {mood === 'sleep' ? (
          <Circle cx={60} cy={80} r={2.5} fill={ink} opacity={0.7} />
        ) : (
          <Path d={mood === 'cheer' ? 'M53 77q7 9 14 0z' : 'M55 78q5 5 10 0'} stroke={ink} strokeWidth={2.6} strokeLinecap="round" fill={mood === 'cheer' ? alpha(ink, 0.9) : 'none'} />
        )}
      </Svg>
    </Animated.View>
  );
}

/** Variante statique, sans animation (listes, icônes). */
export function MascotStatic(props: Omit<Props, 'animated'>) {
  return (
    <View>
      <Mascot {...props} animated={false} />
    </View>
  );
}
