/** Affichage d'une carte de leçon (texte + visuel, quiz ou récap). */
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Icon } from '@/components/Icon';
import { T } from '@/components/Text';
import type { Card } from '@/content';
import { QuizView } from '@/quiz';
import { alpha, useTheme } from '@/theme';
import { VisualView } from '@/visuals';

type Props = {
  card: Card;
  accent: string;
  active: boolean;
  /** Quiz uniquement */
  onAnswer?: (correct: boolean) => void;
  willRetry?: boolean;
};

export function CardView({ card, accent, active, onAnswer, willRetry }: Props) {
  const { colors } = useTheme();
  const { t } = useTranslation();

  if (card.type === 'quiz') {
    return <QuizView quiz={card.quiz} accent={accent} onAnswer={(c) => onAnswer?.(c)} willRetry={willRetry} />;
  }

  if (card.type === 'recap') {
    return (
      <View style={{ gap: 16 }}>
        <T variant="tiny" weight="bold" color={accent} style={{ textTransform: 'uppercase', letterSpacing: 1 }}>
          {t('lesson.recap')}
        </T>
        <T variant="title" accessibilityRole="header">
          {card.title}
        </T>
        {card.points.map((p, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start', padding: 14, borderRadius: 16, backgroundColor: alpha(accent, 0.1) }}>
            <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: accent, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
              <Icon name="check" size={16} color="#FFFFFF" strokeWidth={3} />
            </View>
            <T style={{ flex: 1 }}>{p}</T>
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={{ gap: 18 }}>
      <T variant={card.type === 'intro' ? 'hero' : 'title'} accessibilityRole="header">
        {card.title}
      </T>
      {card.visual ? (
        <View style={{ padding: 16, borderRadius: 24, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
          <VisualView visual={card.visual} accent={accent} active={active} a11y={card.a11y} />
        </View>
      ) : null}
      <T >{card.body}</T>
    </View>
  );
}
