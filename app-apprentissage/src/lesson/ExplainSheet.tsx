/** Feuille « Explique-moi autrement » : 3 styles, IA (Premium) ou texte écrit à la main. */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { Icon } from '@/components/Icon';
import { Sheet } from '@/components/Sheet';
import { T } from '@/components/Text';
import type { TextCard } from '@/content';
import { track } from '@/services/analytics';
import { EXPLAIN_STYLES, explainCard, type ExplainResult, type ExplainStyle } from '@/services/explain';
import { useStore } from '@/store';
import { alpha, useTheme } from '@/theme';

const STYLE_KEYS: Record<ExplainStyle, string> = {
  simple: 'lesson.styleSimple',
  analogy: 'lesson.styleAnalogy',
  example: 'lesson.styleExample',
};

type Props = { visible: boolean; onClose: () => void; card: TextCard | null; lessonId: string; accent: string };

export function ExplainSheet(props: Props) {
  const { t } = useTranslation();
  return (
    <Sheet visible={props.visible} onClose={props.onClose} title={t('lesson.explainTitle')}>
      {/* Remonté à chaque ouverture : l'état repart de zéro. */}
      {props.visible && props.card ? <ExplainBody key={props.card.id} {...props} card={props.card} /> : null}
    </Sheet>
  );
}

function ExplainBody({ onClose, card, lessonId, accent }: Props & { card: TextCard }) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const goals = useStore((s) => s.profile.goals);
  const [style, setStyle] = useState<ExplainStyle | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ExplainResult | null>(null);

  async function choose(s: ExplainStyle) {
    if (loading) return;
    setStyle(s);
    setLoading(true);
    setResult(null);
    track('explain_open', { lessonId, style: s });
    const r = await explainCard({ lessonId, card, style: s, goals, lang: i18n.language });
    setResult(r);
    setLoading(false);
  }

  const reasonText = (reason?: string) => (reason === 'premium' ? t('lesson.aiPremium') : reason === 'limit' ? t('lesson.aiLimit') : reason === 'error' ? t('lesson.aiError') : null);

  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {EXPLAIN_STYLES.map((s) => (
          <Chip key={s} label={t(STYLE_KEYS[s])} selected={style === s} onPress={() => choose(s)} color={accent} />
        ))}
      </View>

      {loading ? <ActivityIndicator color={accent} style={{ marginVertical: 24 }} /> : null}

      {result && result.source !== 'none' ? (
        <View style={{ gap: 10, padding: 16, borderRadius: 18, backgroundColor: alpha(accent, 0.1) }}>
          <T accessibilityLiveRegion="polite">{result.text}</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name={result.source === 'ai' ? 'sparkle' : 'book'} size={14} color={theme.colors.textMuted} />
            <T variant="tiny" muted style={{ flex: 1 }}>
              {result.source === 'ai' ? t('lesson.aiWarning') : t('lesson.handwritten')}
            </T>
          </View>
        </View>
      ) : null}

      {result && result.source === 'none' ? <T muted>{t('lesson.noAlt')}</T> : null}

      {result && result.source !== 'ai' && reasonText(result.reason) ? (
        <T variant="small" muted>
          {reasonText(result.reason)}
        </T>
      ) : null}

      {result && result.source !== 'ai' && result.reason === 'premium' ? (
        <Button
          label={t('profile.premiumCta')}
          icon="sparkle"
          small
          onPress={() => {
            onClose();
            router.push('/paywall');
          }}
        />
      ) : null}
    </View>
  );
}
