/** Bibliothèque : recherche plein texte, favoris, tous les parcours. */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TextInput, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { LessonRow } from '@/components/LessonRow';
import { PathCard } from '@/components/PathCard';
import { Tap } from '@/components/Pressable';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { getAllLessons, getPaths, searchLessons, type Lesson } from '@/content';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

export default function Explore() {
  const theme = useTheme();
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const favorites = useStore((s) => s.progress.favorites);
  const premium = useStore((s) => s.premium.active);
  const dailyId = useStore((s) => s.daily?.lessonId);
  const lessons = useMemo(() => getAllLessons(), []);
  const results = useMemo(() => searchLessons(query, lessons), [query, lessons]);
  const favLessons = lessons.filter((l) => favorites.includes(l.id));
  const locked = (l: Lesson) => !premium && l.order !== 1 && l.id !== dailyId;

  return (
    <Screen keyboardShouldPersistTaps="handled">
      <T variant="title" accessibilityRole="header">
        {t('explore.title')}
      </T>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderRadius: 16, backgroundColor: theme.colors.surface, borderWidth: 1.5, borderColor: theme.colors.border }}>
        <Icon name="search" size={20} color={theme.colors.textFaint} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t('explore.search')}
          placeholderTextColor={theme.colors.textFaint}
          accessibilityLabel={t('explore.search')}
          returnKeyType="search"
          style={{ flex: 1, minHeight: 50, fontFamily: theme.fonts.medium, fontSize: theme.size('body'), color: theme.colors.text }}
        />
        {query ? (
          <Tap onPress={() => setQuery('')} accessibilityLabel={t('common.close')} style={{ padding: 4 }}>
            <Icon name="close" size={18} color={theme.colors.textFaint} />
          </Tap>
        ) : null}
      </View>

      {query.trim().length > 1 ? (
        <View style={{ gap: 8 }}>
          {results.length === 0 ? (
            <T muted center>
              {t('explore.noResult', { query })}
            </T>
          ) : (
            results.map((l) => <LessonRow key={l.id} lesson={l} locked={locked(l)} />)
          )}
        </View>
      ) : (
        <>
          <View style={{ gap: 8 }}>
            <T variant="heading">♥ {t('explore.favorites')}</T>
            {favLessons.length === 0 ? (
              <T variant="small" muted>
                {t('explore.noFavorites')}
              </T>
            ) : (
              favLessons.map((l) => <LessonRow key={l.id} lesson={l} locked={locked(l)} />)
            )}
          </View>
          <View style={{ gap: 10 }}>
            <T variant="heading">{t('explore.allPaths')}</T>
            {getPaths().map((p) => (
              <PathCard key={p.id} path={p} />
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}
