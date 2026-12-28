import { openBrowserAsync } from 'expo-web-browser';
import { Pressable, StyleSheet, View } from 'react-native';

import { hadithLink } from '@/features/hadith/hadith';
import { useI18n } from '@/i18n';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { Icon, Text } from '@/ui';

import { indexOfRef, type Answer, type Source } from './answers';

/** A short answer to a simple question, with every source open to check. */
export function AnswerCard({ answer, onOpenAyah }: { answer: Answer; onOpenAyah: (index: number) => void }) {
  const { t, isRTL } = useI18n();
  const { colors } = useTheme();
  const lang = isRTL ? 'ar' : 'en';
  const labelOf = (source: Source) =>
    source.kind === 'quran'
      ? t('quranSearch.sourceQuran', { ref: source.ref })
      : source.kind === 'hadith'
        ? t('quranSearch.sourceHadith', { id: source.id })
        : source.kind === 'web'
          ? source.name
          : t('quranSearch.sourceText');
  const open = (source: Source) => {
    if (source.kind === 'quran') onOpenAyah(indexOfRef(source.ref));
    else if (source.kind === 'hadith') void openBrowserAsync(hadithLink(lang, source.id));
    else if (source.kind === 'web') void openBrowserAsync(source.url);
  };
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
      <Text variant="label" color="primary" accessibilityRole="header">
        {t('quranSearch.answer')}
      </Text>
      <Text variant="bodyStrong">{answer.text[lang]}</Text>
      {answer.items ? (
        <View>
          {answer.items.map((item, i) => {
            const { ref } = item;
            const row = (
              <>
                <Text color="textMuted" style={styles.number}>
                  {i + 1}
                </Text>
                <Text style={styles.fill}>{item[lang]}</Text>
                {ref ? (
                  <Text variant="caption" color="primary" style={styles.strong}>
                    {ref}
                  </Text>
                ) : null}
              </>
            );
            return ref ? (
              <Pressable
                key={item.en}
                onPress={() => onOpenAyah(indexOfRef(ref))}
                accessibilityRole="button"
                accessibilityHint={t('quranSearch.opensAyah')}
                style={({ pressed }) => [styles.item, pressed && { backgroundColor: colors.surfacePressed }]}>
                {row}
              </Pressable>
            ) : (
              <View key={item.en} style={styles.item}>
                {row}
              </View>
            );
          })}
        </View>
      ) : null}
      {answer.more ? <Text>{answer.more[lang]}</Text> : null}
      <Text variant="label" color="textMuted">
        {t('quranSearch.sources')}
      </Text>
      <View style={styles.sources}>
        {answer.sources.map((source, i) =>
          source.kind === 'text' ? (
            <Text key={i} variant="caption" color="textMuted">
              {labelOf(source)}
            </Text>
          ) : (
            <Pressable
              key={i}
              onPress={() => open(source)}
              accessibilityRole="link"
              style={({ pressed }) => [styles.source, { backgroundColor: pressed ? colors.surfacePressed : colors.primaryMuted }]}>
              <Icon name={source.kind === 'quran' ? 'book-outline' : 'open-outline'} size={15} color="primary" />
              <Text variant="caption" color="primary" style={styles.strong}>
                {labelOf(source)}
              </Text>
            </Pressable>
          ),
        )}
      </View>
      <Text variant="caption" color="textMuted">
        {t('quranSearch.answerNote')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.md, borderRadius: radius.lg, borderWidth: 1 },
  item: { minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.md },
  number: { minWidth: 24 },
  fill: { flex: 1 },
  strong: { fontWeight: '600' },
  sources: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  source: { minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, borderRadius: radius.pill },
});
