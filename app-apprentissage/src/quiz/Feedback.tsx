/** Bandeau de correction affiché après une réponse (couleur + explication). */
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Icon } from '@/components/Icon';
import { T } from '@/components/Text';
import { useTheme } from '@/theme';

export function Feedback({ correct, explanation, willRetry }: { correct: boolean; explanation: string; willRetry?: boolean }) {
  const { colors, reduceMotion } = useTheme();
  const { t } = useTranslation();
  const color = correct ? colors.good : colors.bad;
  return (
    <Animated.View
      entering={reduceMotion ? undefined : FadeInDown.duration(300)}
      accessibilityLiveRegion="polite"
      style={{ padding: 14, borderRadius: 16, backgroundColor: correct ? colors.goodSoft : colors.badSoft, gap: 6 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name={correct ? 'check' : 'close'} color={color} strokeWidth={3} size={20} />
        <T weight="bold" color={color}>
          {correct ? t('quiz.correct') : t('quiz.wrong')}
        </T>
      </View>
      <T variant="small">{explanation}</T>
      {!correct && willRetry ? (
        <T variant="small" weight="semibold" muted>
          {t('quiz.retryLater')}
        </T>
      ) : null}
    </Animated.View>
  );
}
