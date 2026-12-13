/** Barre d'onglets maison : icônes SVG, pastille animée, retour haptique. */
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { alpha, useTheme } from '@/theme';

import { Icon, type IconName } from './Icon';
import { Tap } from './Pressable';
import { T } from './Text';

const TABS: Record<string, { icon: IconName; label: string }> = {
  index: { icon: 'home', label: 'tabs.home' },
  explore: { icon: 'explore', label: 'tabs.explore' },
  review: { icon: 'review', label: 'tabs.review' },
  profile: { icon: 'profile', label: 'tabs.profile' },
};

export function TabBar({ state, navigateToTab, insets, badges = {} }: BottomTabBarProps & { badges?: Record<string, number> }) {
  const theme = useTheme();
  const { t } = useTranslation();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        paddingTop: 8,
        paddingBottom: Math.max(insets.bottom, 10),
        paddingHorizontal: 8,
        backgroundColor: theme.colors.surface,
        borderTopWidth: 1,
        borderTopColor: theme.colors.border,
      }}
    >
      {state.routes.map((route, index) => {
        const meta = TABS[route.name];
        if (!meta) return null;
        const focused = state.index === index;
        const color = focused ? theme.colors.brand : theme.colors.textFaint;
        const badge = badges[route.name] ?? 0;
        return (
          <Tap
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={t(meta.label) + (badge ? ` (${badge})` : '')}
            hapticKind="select"
            onPress={() => navigateToTab(route.key)}
            style={{ flex: 1, alignItems: 'center', gap: 2, paddingVertical: 4 }}
          >
            <View style={{ width: 56, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}>
              {focused ? (
                <Animated.View
                  entering={theme.reduceMotion ? undefined : FadeIn.duration(200)}
                  style={{ position: 'absolute', inset: 0, borderRadius: 16, backgroundColor: alpha(theme.colors.brand, 0.14) }}
                />
              ) : null}
              <Icon name={meta.icon} color={color} size={24} filled={false} strokeWidth={focused ? 2.4 : 2} />
              {badge > 0 ? (
                <View style={{ position: 'absolute', top: -2, right: 8, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: theme.colors.flame, alignItems: 'center', justifyContent: 'center' }}>
                  <T variant="tiny" weight="bold" color="#FFFFFF">
                    {badge > 9 ? '9+' : badge}
                  </T>
                </View>
              ) : null}
            </View>
            <T variant="tiny" weight={focused ? 'bold' : 'medium'} color={color}>
              {t(meta.label)}
            </T>
          </Tap>
        );
      })}
    </View>
  );
}
