/** Panneau qui monte du bas de l'écran (explications, confirmations). */
import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { useTheme } from '@/theme';

import { Icon } from './Icon';
import { Tap } from './Pressable';
import { T } from './Text';

type Props = { visible: boolean; onClose: () => void; title?: string; children: ReactNode };

export function Sheet({ visible, onClose, title, children }: Props) {
  const { colors, radius, space, reduceMotion } = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]} onPress={onClose} accessibilityLabel={t('common.close')} />
      <View style={styles.wrap} pointerEvents="box-none">
        <Animated.View
          entering={reduceMotion ? undefined : SlideInDown.springify().damping(18)}
          accessibilityViewIsModal
          style={{
            backgroundColor: colors.bg,
            borderTopLeftRadius: radius.xl,
            borderTopRightRadius: radius.xl,
            paddingTop: space.md,
            paddingHorizontal: space.xl,
            paddingBottom: insets.bottom + space.xl,
            maxHeight: '85%',
            width: '100%',
            maxWidth: 640,
            alignSelf: 'center',
          }}
        >
          <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: colors.border, marginBottom: space.md }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: space.md }}>
            <T variant="heading" style={{ flex: 1 }} accessibilityRole="header">
              {title}
            </T>
            <Tap onPress={onClose} accessibilityLabel={t('common.close')} style={{ padding: 8 }} hitSlop={8}>
              <Icon name="close" color={colors.textMuted} />
            </Tap>
          </View>
          <ScrollView contentContainerStyle={{ gap: space.md }}>{children}</ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({ wrap: { flex: 1, justifyContent: 'flex-end' } });
