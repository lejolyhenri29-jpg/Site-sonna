/** Répétition espacée : notions à revoir, prévisions sur 7 jours, niveaux. */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Mascot } from '@/components/Mascot';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { T } from '@/components/Text';
import { dayKey, fromDayKey } from '@/lib/dates';
import { countDue, forecast, isMastered, MAX_BOX } from '@/lib/srs';
import { useStore } from '@/store';
import { alpha, useTheme } from '@/theme';

export default function Review() {
  const theme = useTheme();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const srs = useStore((s) => s.progress.srs);
  const items = Object.values(srs);
  const today = dayKey();
  const due = countDue(items, today);
  const days = forecast(items, today, 7);
  const maxDay = Math.max(1, ...days.map((d) => d.count));
  const boxes = Array.from({ length: MAX_BOX }, (_, i) => items.filter((it) => it.box === i + 1).length);
  const mastered = items.filter(isMastered).length;
  const weekday = new Intl.DateTimeFormat(i18n.language, { weekday: 'short' });

  return (
    <Screen>
      <T variant="title" accessibilityRole="header">
        {t('review.title')}
      </T>
      <Surface style={{ alignItems: 'center', gap: 12 }}>
        <Mascot size={96} mood={due > 0 ? 'happy' : 'sleep'} color={theme.colors.flame} />
        {due > 0 ? (
          <>
            <T variant="heading" center>
              {t('home.reviewsDue', { count: due })}
            </T>
            <T variant="small" muted center>
              {t('review.intro')}
            </T>
            <Button label={t('review.start', { count: Math.min(due, 10) })} onPress={() => router.push('/review-session')} color={theme.colors.flame} style={{ alignSelf: 'stretch' }} />
          </>
        ) : (
          <>
            <T variant="heading" center>
              {t('review.empty')}
            </T>
            <T variant="small" muted center>
              {t('review.emptyBody')}
            </T>
          </>
        )}
      </Surface>

      <Surface style={{ gap: 12 }}>
        <T weight="bold">{t('review.upcoming')}</T>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 120 }} accessible accessibilityLabel={days.map((d) => `${weekday.format(fromDayKey(d.day))} : ${d.count}`).join(', ')}>
          {days.map((d, i) => (
            <View key={d.day} style={{ flex: 1, alignItems: 'center', gap: 4, justifyContent: 'flex-end', height: '100%' }}>
              <T variant="tiny" weight="bold" muted>
                {d.count || ''}
              </T>
              <View style={{ width: '70%', height: Math.max(4, (d.count / maxDay) * 80), borderRadius: 6, backgroundColor: i === 0 ? theme.colors.flame : alpha(theme.colors.flame, 0.35) }} />
              <T variant="tiny" muted>
                {weekday.format(fromDayKey(d.day))}
              </T>
            </View>
          ))}
        </View>
      </Surface>

      <Surface style={{ gap: 12 }}>
        <T weight="bold">{t('review.boxes')}</T>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {boxes.map((n, i) => (
            <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4, paddingVertical: 10, borderRadius: 12, backgroundColor: alpha(theme.colors.brand, 0.06 + i * 0.05) }}>
              <T weight="bold">{n}</T>
              <T variant="tiny" muted>
                {i + 1}
              </T>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <T variant="small" muted>
            {t('review.learning')} : {items.length - mastered}
          </T>
          <T variant="small" weight="bold" color={theme.colors.good}>
            {t('review.mastered')} : {mastered}
          </T>
        </View>
      </Surface>
    </Screen>
  );
}
