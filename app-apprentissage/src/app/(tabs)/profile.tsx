/** Profil : niveau, statistiques, badges, actions réalisées, abonnement. */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Mascot } from '@/components/Mascot';
import { ProgressBar } from '@/components/ProgressBar';
import { Tap } from '@/components/Pressable';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { T } from '@/components/Text';
import { getLesson } from '@/content';
import { BADGES, levelInfo } from '@/lib/gamification';
import { isMastered } from '@/lib/srs';
import { useStore } from '@/store';
import { alpha, useTheme } from '@/theme';

function Stat({ value, label }: { value: string | number; label: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexBasis: '47%', flexGrow: 1, padding: 14, borderRadius: 16, backgroundColor: colors.surfaceAlt, gap: 2 }}>
      <T variant="title">{value}</T>
      <T variant="small" muted>
        {label}
      </T>
    </View>
  );
}

export default function Profile() {
  const theme = useTheme();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const progress = useStore((s) => s.progress);
  const premium = useStore((s) => s.premium);
  const level = levelInfo(progress.xpTotal);
  const mastered = Object.values(progress.srs).filter(isMastered).length;
  const actions = Object.entries(progress.actions).sort((a, b) => b[1].localeCompare(a[1]));
  const date = new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'short' });

  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T variant="title" accessibilityRole="header">
          {t('profile.title')}
        </T>
        <Tap onPress={() => router.push('/settings')} accessibilityLabel={t('profile.settings')} style={{ padding: 8 }}>
          <Icon name="settings" color={theme.colors.textMuted} />
        </Tap>
      </View>

      <Surface style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Mascot size={84} mood="happy" />
        <View style={{ flex: 1, gap: 6 }}>
          <T variant="heading">{t('profile.level', { level: level.level })}</T>
          <ProgressBar progress={level.progress} />
          <T variant="small" muted>
            {t('profile.toNext', { current: level.current, needed: level.needed })}
          </T>
        </View>
      </Surface>

      {/* Abonnement */}
      {premium.active ? (
        <Surface style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Icon name="sparkle" color={theme.colors.brand} />
          <T weight="bold" style={{ flex: 1 }}>
            {premium.trial ? t('profile.premiumTrial') : t('profile.premiumActive')}
          </T>
        </Surface>
      ) : (
        <Tap onPress={() => router.push('/paywall')} style={{ padding: 18, borderRadius: theme.radius.lg, backgroundColor: theme.colors.brand, flexDirection: 'row', alignItems: 'center', gap: 12 }} accessibilityLabel={t('profile.premiumCta')}>
          <Icon name="sparkle" color="#FFFFFF" />
          <T weight="bold" color="#FFFFFF" style={{ flex: 1 }}>
            {t('profile.premiumCta')}
          </T>
          <Icon name="chevronRight" color="#FFFFFF" />
        </Tap>
      )}

      <View style={{ gap: 10 }}>
        <T variant="heading">{t('profile.stats')}</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <Stat value={Object.keys(progress.completed).length} label={t('profile.statLessons')} />
          <Stat value={`${progress.streak.best} 🔥`} label={t('profile.statStreak')} />
          <Stat value={mastered} label={t('profile.statMastered')} />
          <Stat value={progress.xpTotal} label={t('profile.statXp')} />
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <T variant="heading">{t('profile.badges')}</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {BADGES.map((b) => {
            const owned = !!progress.badges[b.id];
            return (
              <View
                key={b.id}
                accessible
                accessibilityLabel={`${t(`badges.${b.id}`)}${owned ? '' : ' (verrouillé)'}`}
                style={{ width: '30%', flexGrow: 1, alignItems: 'center', gap: 6, paddingVertical: 14, paddingHorizontal: 6, borderRadius: 16, backgroundColor: owned ? alpha(theme.colors.brand, 0.12) : theme.colors.surfaceAlt, opacity: owned ? 1 : 0.5 }}
              >
                <T style={{ fontSize: 30, lineHeight: 38 }}>{owned ? b.icon : '🔒'}</T>
                <T variant="tiny" weight="semibold" center>
                  {t(`badges.${b.id}`)}
                </T>
              </View>
            );
          })}
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <T variant="heading">{t('profile.actions')}</T>
        {actions.length === 0 ? (
          <T variant="small" muted>
            {t('profile.noActions')}
          </T>
        ) : (
          actions.slice(0, 20).map(([lessonId, when]) => (
            <View key={lessonId} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Icon name="check" size={18} color={theme.colors.good} strokeWidth={3} />
              <T style={{ flex: 1 }} numberOfLines={1}>
                {getLesson(lessonId)?.title ?? lessonId}
              </T>
              <T variant="small" muted>
                {date.format(new Date(when))}
              </T>
            </View>
          ))
        )}
      </View>

      <Button label={t('profile.settings')} variant="secondary" icon="settings" onPress={() => router.push('/settings')} />
    </Screen>
  );
}
