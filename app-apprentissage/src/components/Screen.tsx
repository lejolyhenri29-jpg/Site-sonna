/** Conteneur d'écran : fond du thème, marges de sécurité (encoche) et défilement. */
import type { ReactNode } from 'react';
import { ScrollView, View, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

type Props = { children: ReactNode; scroll?: boolean; padded?: boolean; bottomInset?: number } & Pick<ScrollViewProps, 'keyboardShouldPersistTaps'>;

export const MAX_WIDTH = 640;

export function Screen({ children, scroll = true, padded = true, bottomInset = 0, keyboardShouldPersistTaps }: Props) {
  const { colors, space } = useTheme();
  const insets = useSafeAreaInsets();
  const inner = {
    paddingTop: insets.top + space.md,
    paddingBottom: insets.bottom + space.xxl + bottomInset,
    paddingHorizontal: padded ? space.xl - 4 : 0,
    width: '100%' as const,
    maxWidth: MAX_WIDTH,
    alignSelf: 'center' as const,
    gap: space.lg,
  };
  if (!scroll) return <View style={[{ flex: 1, backgroundColor: colors.bg }]}><View style={[inner, { flex: 1 }]}>{children}</View></View>;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={inner} keyboardShouldPersistTaps={keyboardShouldPersistTaps}>
      {children}
    </ScrollView>
  );
}
