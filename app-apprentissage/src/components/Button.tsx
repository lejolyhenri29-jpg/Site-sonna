/** Bouton principal / secondaire / discret, toujours au moins 48 px de haut (accessibilité). */
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';

import { Icon, type IconName } from './Icon';
import { Tap } from './Pressable';
import { T } from './Text';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  icon?: IconName;
  iconRight?: IconName;
  color?: string;
  disabled?: boolean;
  loading?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

export function Button({ label, onPress, variant = 'primary', icon, iconRight, color, disabled, loading, small, style, accessibilityHint }: Props) {
  const { colors, radius } = useTheme();
  const main = color ?? colors.brand;
  const bg = variant === 'primary' ? main : variant === 'secondary' ? colors.surface : variant === 'danger' ? colors.badSoft : 'transparent';
  const fg = variant === 'primary' ? colors.onBrand : variant === 'danger' ? colors.bad : variant === 'secondary' ? colors.text : main;
  return (
    <Tap
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      style={[
        styles.base,
        {
          backgroundColor: bg,
          borderRadius: radius.pill,
          minHeight: small ? 44 : 56,
          paddingHorizontal: small ? 16 : 24,
          borderWidth: variant === 'secondary' ? 1.5 : 0,
          borderColor: colors.border,
        },
        variant === 'primary' ? { shadowColor: main, shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 4 } : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.row}>
          {icon ? <Icon name={icon} size={20} color={fg} /> : null}
          <T variant={small ? 'small' : 'body'} weight="bold" color={fg} numberOfLines={1}>
            {label}
          </T>
          {iconRight ? <Icon name={iconRight} size={20} color={fg} /> : null}
        </View>
      )}
    </Tap>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
