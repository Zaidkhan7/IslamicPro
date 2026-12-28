import { router } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { StyleSheet, View } from 'react-native';

import { HadithCard } from '@/features/hadith/HadithCard';
import { useMushafText, useTranslationText } from '@/features/quran/hooks';
import { SURAHS } from '@/features/quran/quran';
import { isArabicScript } from '@/features/quran/search/engine';
import { ResultCard } from '@/features/quran/search/ResultCard';
import { useQuranSettings } from '@/features/quran/store';
import { useI18n } from '@/i18n';
import { spacing } from '@/theme';
import { ArabicText, Text } from '@/ui';

import type { Answer, Source } from '../service';

const direction = (text: string) => ({ writingDirection: isArabicScript(text) ? 'rtl' : 'ltr', textAlign: isArabicScript(text) ? 'right' : 'left' }) as const;
const ayahIndex = (s: { surah: number; ayah: number }) => SURAHS[s.surah - 1].start + s.ayah - 1;

function open(source: Source) {
  if (source.kind === 'hadith') return void openBrowserAsync(source.translation.link);
  router.push({
    pathname: '/quran/[kind]/[id]',
    // `peek` keeps the reader's own place in "Continue Reading".
    params: { kind: 'surah', id: String(source.surah), translation: '1', at: String(ayahIndex(source)), peek: '1' },
  });
}

/** An answer, with tappable source numbers, and the exact text of each source below it. */
export function AnswerView({ answer }: { answer: Answer }) {
  const { t } = useI18n();
  if (answer.status === 'none') return <Text>{t('ask.noAnswer')}</Text>;
  return (
    <View style={styles.answer}>
      {answer.text.split(/\n+/).map((line, i) => (
        <Text key={i} style={direction(line)}>
          {line.split(/(\[\d+\])/).map((part, j) => {
            const source = answer.sources[Number(/^\[(\d+)\]$/.exec(part)?.[1]) - 1];
            return source ? (
              <Text key={j} variant="caption" color="accent" style={styles.mark} accessibilityRole="link" onPress={() => open(source)}>
                {part}
              </Text>
            ) : (
              part.replace(/^- /, '•  ')
            );
          })}
        </Text>
      ))}
      {answer.sources.length ? (
        <>
          <Text variant="label" color="textMuted" accessibilityRole="header" style={styles.sourcesTitle}>
            {t('ask.sources')}
          </Text>
          {answer.sources.map((source, i) => (
            <View key={source.id} style={styles.source}>
              <Text variant="caption" color="accent" style={styles.mark}>{`[${i + 1}]`}</Text>
              <View style={styles.card}>{source.kind === 'quran' ? <AyahSource source={source} /> : 
                  <HadithCard
                    {...source.translation}
                    language={source.language}
                    other={
                      source.arabic ? (
                        <ArabicText size={20} accessibilityLanguage="ar">
                          {source.arabic.text}
                        </ArabicText>
                      ) : null
                    }
                  />
                }</View>
            </View>
          ))}
        </>
      ) : null}
    </View>
  );
}

/** The ayah comes from the text in the app, in the reader's own translation. */
function AyahSource({ source }: { source: Extract<Source, { kind: 'quran' }> }) {
  const translationId = useQuranSettings((s) => s.translation);
  const arabic = useMushafText().data;
  const translation = useTranslationText(translationId).data;
  const index = ayahIndex(source);
  if (!arabic || !translation) return null;
  return <ResultCard index={index} arabic={arabic[index]} translation={translation[index]} translationId={translationId} onOpen={() => open(source)} />;
}

const styles = StyleSheet.create({
  answer: { gap: spacing.sm },
  mark: { fontWeight: '700' },
  sourcesTitle: { textTransform: 'uppercase', paddingTop: spacing.sm },
  source: { flexDirection: 'row', gap: spacing.sm },
  card: { flex: 1 },
});
