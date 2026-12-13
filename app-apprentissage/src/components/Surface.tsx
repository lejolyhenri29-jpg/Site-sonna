/** Carte de fond (blanc en clair, gris-violet en sombre) avec coins arrondis. */
import { View, type ViewProps } from 'react-native';

import { useTheme } from '@/theme';

export function Surface({ style, padded = true, alt = false, ...rest }: ViewProps & { padded?: boolean; alt?: boolean }) {
  const { colors, radius, space, dark } = useTheme();
  return (
    <View
      {...rest}
      style={[
        {
          backgroundColor: alt ? colors.surfaceAlt : colors.surface,
          borderRadius: radius.lg,
          padding: padded ? space.lg : 0,
          borderWidth: dark ? 1 : 0,
          borderColor: colors.border,
          shadowColor: '#2B2160',
          shadowOpacity: dark ? 0 : 0.06,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
          elevation: dark ? 0 : 2,
        },
        style,
      ]}
    />
  );
}
