/** Ligne d'une leçon (recherche, favoris, détail d'un parcours). */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { getPath, type Lesson } from '@/content';
import { useStore } from '@/store';
import { alpha, useTheme } from '@/theme';

import { Icon } from './Icon';
import { Tap } from './Pressable';
import { T } from './Text';

export function LessonRow({ lesson, locked }: { lesson: Lesson; locked?: boolean }) {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const done = useStore((s) => !!s.progress.completed[lesson.id]);
  const path = getPath(lesson.pathId);
  const color = theme.color(path?.color);
  return (
    <Tap
      onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } })}
      accessibilityLabel={`${lesson.title}. ${lesson.subtitle}${done ? `. ${t('path.lessonDone')}` : ''}${locked ? `. ${t('common.locked')}` : ''}`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border }}
    >
      <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: alpha(color, 0.16), alignItems: 'center', justifyContent: 'center' }}>
        {done ? <Icon name="check" color={color} strokeWidth={3} /> : <T style={{ fontSize: 22, lineHeight: 28 }}>{path?.icon}</T>}
      </View>
      <View style={{ flex: 1 }}>
        <T weight="bold" numberOfLines={1}>
          {lesson.title}
        </T>
        <T variant="small" muted numberOfLines={1}>
          {lesson.subtitle}
        </T>
      </View>
      {locked ? <Icon name="lock" size={18} color={theme.colors.textFaint} /> : <Icon name="chevronRight" size={18} color={theme.colors.textFaint} />}
    </Tap>
  );
}
