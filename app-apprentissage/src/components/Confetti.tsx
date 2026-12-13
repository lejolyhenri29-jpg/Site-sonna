/**
 * Petite explosion de confettis pour les célébrations (fin de leçon, objectif).
 * Désactivée si l'utilisateur a demandé de réduire les animations.
 */
import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { topicColors, useTheme } from '@/theme';

function Piece({ index, color }: { index: number; color: string }) {
  const p = useSharedValue(0);
  const angle = (index / 28) * Math.PI * 2 + (index % 3) * 0.3;
  const distance = 120 + (index % 5) * 28;
  useEffect(() => {
    p.value = withDelay((index % 6) * 25, withTiming(1, { duration: 1300, easing: Easing.out(Easing.cubic) }));
  }, [p, index]);
  const style = useAnimatedStyle(() => ({
    opacity: 1 - p.value * p.value,
    transform: [
      { translateX: Math.cos(angle) * distance * p.value },
      { translateY: Math.sin(angle) * distance * p.value + 140 * p.value * p.value },
      { rotate: `${p.value * 540 * (index % 2 ? 1 : -1)}deg` },
    ],
  }));
  return <Animated.View style={[styles.piece, { backgroundColor: color, borderRadius: index % 3 === 0 ? 5 : 2 }, style]} />;
}

export function Confetti({ trigger = 0 }: { trigger?: number }) {
  const { reduceMotion, dark } = useTheme();
  const colors = useMemo(() => Object.values(topicColors[dark ? 'dark' : 'light']).slice(0, 6), [dark]);
  if (reduceMotion) return null;
  return (
    <View pointerEvents="none" style={styles.wrap} key={trigger}>
      {Array.from({ length: 28 }, (_, i) => (
        <Piece key={i} index={i} color={colors[i % colors.length]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: '30%', left: '50%', width: 0, height: 0 },
  piece: { position: 'absolute', width: 10, height: 14 },
});
