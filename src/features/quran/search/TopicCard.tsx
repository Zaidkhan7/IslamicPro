import { Pressable, StyleSheet, View } from 'react-native';

import type { Surah } from '@/features/quran/quran';
import { useI18n } from '@/i18n';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { Icon, Text } from '@/ui';

import type { Passage } from './finder';
import type { Topic } from './topics';

/** What the search was understood to be about, with the passages to read. */
export function TopicCard({ topic, passages, hasResults, onOpen }: { topic: Topic; passages: Passage[]; hasResults: boolean; onOpen: (index: number) => void }) {
  const { t, isRTL } = useI18n();
  const { colors } = useTheme();
  const name = isRTL ? topic.ar : topic.en;
  return (
    <View style={[styles.card, { backgroundColor: colors.primaryMuted }]}>
      <Text variant="heading" accessibilityRole="header">
        {name}
      </Text>
      {topic.unnamed ? <Text color="textMuted">{t(hasResults ? 'quranSearch.unnamed' : 'quranSearch.unnamedNone', { name })}</Text> : null}
      {passages.length ? (
        <>
          <Text variant="label" color="textMuted">
            {t('quranSearch.readPassages')}
          </Text>
          <View style={styles.passages}>
            {passages.map((p) => {
              const where = `${isRTL ? p.surah.arabic : p.surah.name} ${p.surah.number}:${p.from}${p.to > p.from ? `–${p.to}` : ''}`;
              return (
                <Pressable
                  key={where}
                  onPress={() => onOpen(p.index)}
                  accessibilityRole="button"
                  accessibilityHint={t('quranSearch.opensAyah')}
                  style={({ pressed }) => [styles.passage, { backgroundColor: pressed ? colors.surfacePressed : colors.surface }]}>
                  <Icon name="book-outline" size={16} color="primary" />
                  <Text variant="caption" color="primary" style={styles.where}>
                    {where}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </>
      ) : null}
    </View>
  );
}

/** A surah whose name was searched. */
export function SurahRow({ surah, onOpen }: { surah: Surah; onOpen: () => void }) {
  const { t, isRTL } = useI18n();
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      style={({ pressed }) => [styles.surah, { backgroundColor: pressed ? colors.surfacePressed : colors.primaryMuted }]}>
      <Icon name="book-outline" size={22} color="primary" />
      <View style={styles.fill}>
        <Text variant="bodyStrong" color="primary">
          {t('quranSearch.openSurah', { surah: isRTL ? surah.arabic : surah.name })}
        </Text>
        <Text variant="caption" color="textMuted">
          {isRTL ? '' : `${surah.meaning} · `}
          {t('quran.ayahCount', { count: surah.ayahs })}
        </Text>
      </View>
      <Icon name="chevron-forward" size={18} color="primary" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.sm, borderRadius: radius.lg },
  passages: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  passage: { minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, borderRadius: radius.pill },
  where: { fontWeight: '600' },
  surah: { minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.md },
  fill: { flex: 1 },
});
