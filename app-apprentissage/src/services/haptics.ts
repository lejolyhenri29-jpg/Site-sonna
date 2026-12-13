/**
 * Retours haptiques (vibrations légères), désactivables dans les réglages.
 * Sans effet sur le web.
 */
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { useStore } from '@/store';

export type HapticKind = 'tap' | 'select' | 'success' | 'error' | 'warning' | 'heavy';

export function haptic(kind: HapticKind = 'tap'): void {
  if (Platform.OS === 'web' || !useStore.getState().settings.haptics) return;
  const run = async () => {
    switch (kind) {
      case 'tap':
        return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      case 'heavy':
        return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      case 'select':
        return Haptics.selectionAsync();
      case 'success':
        return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      case 'error':
        return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      case 'warning':
        return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
  };
  run().catch(() => {});
}
