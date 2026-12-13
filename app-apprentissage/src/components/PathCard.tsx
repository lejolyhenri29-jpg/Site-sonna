/** Carte d'un parcours : icône, titre, progression. */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import type { Path } from '@/content';
import { pathProgress } from '@/lib/plan';
import { useStore } from '@/store';
import { alpha, useTheme } from '@/theme';

import { ProgressRing } from './ProgressRing';
import { Tap } from './Pressable';
import { T } from './Text';

export function PathCard({ path, compact = false }: { path: Path; compact?: boolean }) {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const completed = useStore((s) => s.progress.completed);
  const { done, total, ratio } = pathProgress(path, completed);
  const color = theme.color(path.color);
  return (
    <Tap
      onPress={() => router.push(`/path/${path.id}`)}
      accessibilityLabel={`${path.title}. ${path.subtitle}. ${t('explore.progress', { done, total })}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.space.lg,
        padding: theme.space.lg,
        borderRadius: theme.radius.lg,
        backgroundColor: alpha(color, theme.dark ? 0.16 : 0.1),
        borderWidth: 1.5,
        borderColor: alpha(color, 0.3),
      }}
    >
      <View style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: alpha(color, 0.22), alignItems: 'center', justifyContent: 'center' }}>
        <T style={{ fontSize: 28, lineHeight: 34 }}>{path.icon}</T>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T variant="heading" numberOfLines={2}>
          {path.title}
        </T>
        {!compact ? (
          <T variant="small" muted numberOfLines={2}>
            {path.subtitle}
          </T>
        ) : null}
        <T variant="tiny" weight="semibold" color={color}>
          {t('common.lessons', { count: total })} · {t('explore.progress', { done, total })}
        </T>
      </View>
      <ProgressRing progress={ratio} size={40} stroke={5} color={color} track={alpha(color, 0.18)} />
    </Tap>
  );
}
