/** Détail d'un parcours : description, progression et liste des leçons. */
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { LessonRow } from '@/components/LessonRow';
import { ProgressBar } from '@/components/ProgressBar';
import { Tap } from '@/components/Pressable';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { getLesson, getPath } from '@/content';
import { dayKey } from '@/lib/dates';
import { canOpenLesson, nextLessonInPath, pathProgress } from '@/lib/plan';
import { useStore } from '@/store';
import { alpha, useTheme } from '@/theme';

export default function PathScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const completed = useStore((s) => s.progress.completed);
  const premium = useStore((s) => s.premium.active);
  const daily = useStore((s) => s.daily);
  const path = getPath(id);

  if (!path) {
    return (
      <Screen>
        <Stack.Screen options={{ headerShown: false }} />
        <T>404</T>
        <Button label={t('common.back')} onPress={() => router.back()} />
      </Screen>
    );
  }

  const color = theme.color(path.color);
  const progress = pathProgress(path, completed);
  const next = nextLessonInPath(path, completed);
  const dailyLessonId = daily?.day === dayKey() ? daily.lessonId : undefined;
  const lessons = path.lessons.map((lid) => getLesson(lid)).filter((l) => l !== undefined);

  return (
    <Screen>
      <Stack.Screen options={{ headerShown: false }} />
      <Tap onPress={() => router.back()} accessibilityLabel={t('common.back')} style={{ alignSelf: 'flex-start', padding: 8, marginLeft: -8 }}>
        <Icon name="arrowLeft" color={theme.colors.text} />
      </Tap>

      <View style={{ padding: 22, borderRadius: theme.radius.xl, backgroundColor: alpha(color, 0.14), gap: 10 }}>
        <T style={{ fontSize: 44, lineHeight: 52 }}>{path.icon}</T>
        <T variant="hero" accessibilityRole="header">
          {path.title}
        </T>
        <T muted>{path.description}</T>
        <View style={{ gap: 6, marginTop: 6 }}>
          <ProgressBar progress={progress.ratio} color={color} />
          <T variant="small" muted>
            {progress.done}/{progress.total} · {t('common.lessons', { count: progress.total })}
          </T>
        </View>
      </View>

      {next ? (
        <Button
          label={progress.done === 0 ? t('path.start') : t('path.continue')}
          iconRight="arrowRight"
          color={color}
          onPress={() => {
            const lesson = getLesson(next);
            if (lesson && !canOpenLesson(lesson, { premium, dailyLessonId })) router.push('/paywall');
            else router.push({ pathname: '/lesson/[id]', params: { id: next } });
          }}
        />
      ) : (
        <T variant="heading" center>
          {t('path.completed')}
        </T>
      )}

      <View style={{ gap: 10 }}>
        {lessons.map((lesson) => (
          <LessonRow key={lesson.id} lesson={lesson} locked={!canOpenLesson(lesson, { premium, dailyLessonId })} />
        ))}
      </View>
    </Screen>
  );
}
