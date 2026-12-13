/** Pastille « série de jours » avec la flamme (grise si pas encore validée aujourd'hui). */
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { alpha, useTheme } from '@/theme';

import { Icon } from './Icon';
import { T } from './Text';

export function StreakPill({ days, activeToday, freezes }: { days: number; activeToday: boolean; freezes: number }) {
  const { colors, radius } = useTheme();
  const { t } = useTranslation();
  const color = activeToday ? colors.flame : colors.textFaint;
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <View
        accessible
        accessibilityLabel={t('home.streakDays', { count: days })}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, backgroundColor: alpha(color, 0.14) }}
      >
        <Icon name="flame" size={18} color={color} filled={activeToday} />
        <T weight="bold" color={color}>
          {days}
        </T>
      </View>
      {freezes > 0 ? (
        <View
          accessible
          accessibilityLabel={t('home.freezes', { count: freezes })}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill, backgroundColor: alpha('#3D9BFF', 0.14) }}
        >
          <Icon name="snow" size={16} color="#3D9BFF" />
          <T weight="bold" color="#3D9BFF">
            {freezes}
          </T>
        </View>
      ) : null}
    </View>
  );
}
