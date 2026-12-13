/** Pastille sélectionnable (onboarding, réglages). */
import { View } from 'react-native';

import { alpha, useTheme } from '@/theme';

import { Icon } from './Icon';
import { Tap } from './Pressable';
import { T } from './Text';

type Props = { label: string; selected: boolean; onPress: () => void; emoji?: string; color?: string; full?: boolean };

export function Chip({ label, selected, onPress, emoji, color, full }: Props) {
  const { colors, radius } = useTheme();
  const main = color ?? colors.brand;
  return (
    <Tap
      onPress={onPress}
      hapticKind="select"
      accessibilityRole={full ? 'radio' : 'checkbox'}
      accessibilityState={{ checked: selected, selected }}
      accessibilityLabel={label}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 14,
        paddingHorizontal: 16,
        minHeight: 52,
        borderRadius: radius.md,
        borderWidth: 2,
        borderColor: selected ? main : colors.border,
        backgroundColor: selected ? alpha(main, 0.12) : colors.surface,
        alignSelf: full ? 'stretch' : 'flex-start',
      }}
    >
      {emoji ? <T variant="heading">{emoji}</T> : null}
      <T weight="semibold" style={{ flexShrink: 1, flexGrow: full ? 1 : 0 }}>
        {label}
      </T>
      {full ? (
        <View
          style={{
            width: 24,
            height: 24,
            borderRadius: 12,
            borderWidth: 2,
            borderColor: selected ? main : colors.border,
            backgroundColor: selected ? main : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {selected ? <Icon name="check" size={16} color={colors.onBrand} strokeWidth={3} /> : null}
        </View>
      ) : null}
    </Tap>
  );
}
