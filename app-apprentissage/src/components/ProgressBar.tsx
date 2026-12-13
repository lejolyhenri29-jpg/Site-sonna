/** Barre de progression horizontale animée. */
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { useTheme } from '@/theme';

export function ProgressBar({ progress, color, height = 8 }: { progress: number; color?: string; height?: number }) {
  const theme = useTheme();
  const value = useSharedValue(progress);
  useEffect(() => {
    value.value = theme.reduceMotion ? progress : withTiming(progress, { duration: 500 });
  }, [progress, theme.reduceMotion, value]);
  const style = useAnimatedStyle(() => ({ width: `${Math.max(0, Math.min(1, value.value)) * 100}%` }));
  return (
    <View style={{ height, borderRadius: height, backgroundColor: theme.colors.surfaceAlt, overflow: 'hidden' }}>
      <Animated.View style={[{ height, borderRadius: height, backgroundColor: color ?? theme.colors.brand }, style]} />
    </View>
  );
}
