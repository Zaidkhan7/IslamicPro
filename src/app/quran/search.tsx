import { router, Stack, useLocalSearchParams } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { hadithLink, useHadithTexts, type HadithLanguage } from '@/features/hadith/hadith';
import { HadithCard } from '@/features/hadith/HadithCard';
import { useMushafText, useTranslationText } from '@/features/quran/hooks';
import { locateAyah } from '@/features/quran/quran';
import { isArabicScript, languagesOf, matcher } from '@/features/quran/search/engine';
import { AnswerCard } from '@/features/quran/search/AnswerCard';
import { scriptOf, type Found, type FoundAyah, type FoundHadith } from '@/features/quran/search/finder';
import { ResultCard } from '@/features/quran/search/ResultCard';
import { SurahRow, TopicCard } from '@/features/quran/search/TopicCard';
import { useQuranSearch } from '@/features/quran/search/useQuranSearch';
import { useQuranSettings } from '@/features/quran/store';
import { isBundled } from '@/features/quran/translations';
import { useI18n } from '@/i18n';
import { isSupabaseConfigured } from '@/lib/supabase';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { ArabicText, Button, ErrorState, Icon, LoadingState, SegmentedControl, Text } from '@/ui';

const EXAMPLES = ['people of the elephant', 'Umar', 'Yusuf', 'kindness to parents', 'When was Muhammad born?', 'List the battles', 'I feel sad', '2:255', 'إن مع العسر يسرا', 'صبر', 'ماں باپ کے ساتھ احسان', 'कठिनाई के साथ आसानी'];
/** Results of each kind shown together, before "See all". */
const FIRST = 6;

type Filter = 'all' | 'quran' | 'hadith';
type Row =
  | { type: 'heading'; of: 'quran' | 'hadith'; count: number; more: boolean }
  | { type: 'ayah'; ayah: FoundAyah }
  | { type: 'hadith'; hadith: FoundHadith };

function rowsOf({ ayat, hadith, hadithFirst }: Found, filter: Filter): Row[] {
  const limit = filter === 'all' ? FIRST : Infinity;
  const quranRows: Row[] = ayat.length
    ? [{ type: 'heading', of: 'quran', count: ayat.length, more: ayat.length > limit }, ...ayat.slice(0, limit).map((ayah): Row => ({ type: 'ayah', ayah }))]
    : [];
  const hadithRows: Row[] = hadith.length
    ? [{ type: 'heading', of: 'hadith', count: hadith.length, more: hadith.length > limit }, ...hadith.slice(0, limit).map((h): Row => ({ type: 'hadith', hadith: h }))]
    : [];
  if (filter !== 'all') return filter === 'quran' ? quranRows : hadithRows;
  return hadithFirst ? [...hadithRows, ...quranRows] : [...quranRows, ...hadithRows];
}

const openAyah = (index: number) =>
  router.push({
    pathname: '/quran/[kind]/[id]',
    // `peek` keeps the reader's own place in "Continue Reading".
    params: { kind: 'surah', id: String(locateAyah(index).surah.number), translation: '1', at: String(index), peek: '1' },
  });

const showSimilar = (index: number) => router.push({ pathname: '/quran/search', params: { similar: String(index) } });

/**
 * Search the Quran and hadith by a name, a story, a subject, a line, a place
 * or a feeling, in Arabic, English, Urdu or Hindi; or, with `similar`, list
 * the ayat most like one ayah.
 */
export default function QuranSearchScreen() {
  const { q, similar } = useLocalSearchParams<{ q?: string; similar?: string }>();
  const { t, isRTL } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const translationId = useQuranSettings((s) => s.translation);
  const arabic = useMushafText();
  const translation = useTranslationText(translationId);

  const [query, setQuery] = useState(q ?? '');
  const [submitted, setSubmitted] = useState(q ?? '');
  const [typing, setTyping] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const search = useQuranSearch(scriptOf(submitted));

  // Search a moment after typing stops, so each keystroke stays quick.
  useEffect(() => {
    if (query === submitted) return;
    const timer = setTimeout(() => {
      setSubmitted(query);
      setTyping(true);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, submitted]);

  const source = similar === undefined ? null : Number(similar);
  const finder = search.data?.finder;
  const found = useMemo((): Found | null => {
    if (!finder) return null;
    if (source === null) return finder.find(submitted, { typing });
    const ayat = finder.quran.similar(source, 25).map((index): FoundAyah => ({ index, kind: 'meaning' }));
    return { surahs: [], topics: [], ayat, hadith: [], marks: '', hadithFirst: false };
  }, [finder, source, submitted, typing]);

  const languages = languagesOf(submitted);
  const marks = found?.marks ?? '';
  const matchers = Object.fromEntries(languages.map((l) => [l, matcher(marks, l)]));
  // Search knows the words of the bundled translations only; a downloaded one is shown without marks.
  const translationMatch = isBundled(translationId) ? matchers[translationId] : undefined;

  const submit = () => {
    setSubmitted(query);
    setTyping(false);
  };
  const pick = (text: string) => {
    setQuery(text);
    setSubmitted(text);
    setTyping(false);
    setFilter('all');
  };

  const searched = submitted.trim();
  const ready = found && arabic.data && translation.data;
  const error = search.error ?? arabic.error ?? translation.error;
  const rows: Row[] = !ready ? [] : source !== null ? found.ayat.map((ayah) => ({ type: 'ayah', ayah })) : rowsOf(found, filter);

  const header =
    source !== null ? (
      <View style={styles.headerBlock}>
        <Text color="textMuted">{t('quranSearch.similarIntro')}</Text>
        {arabic.data && translation.data ? (
          <ResultCard
            index={source}
            arabic={arabic.data[source]}
            translation={translation.data[source]}
            translationId={translationId}
            onOpen={() => openAyah(source)}
          />
        ) : null}
        <Text variant="heading" accessibilityRole="header">
          {t('quranSearch.similarHeading')}
        </Text>
      </View>
    ) : (
      <View style={styles.headerBlock}>
        <View style={[styles.inputRow, { backgroundColor: colors.surfaceAlt }]}>
          <Icon name="search" size={20} color="textMuted" />
          <TextInput
            autoFocus={!q}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={submit}
            placeholder={t('quranSearch.placeholder')}
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={t('quranSearch.title')}
            autoCorrect={false}
            returnKeyType="search"
            style={[styles.input, { color: colors.text, textAlign: isArabicScript(query) || (!query && isRTL) ? 'right' : 'left' }]}
          />
          {query ? (
            <Pressable onPress={() => pick('')} style={styles.clear} accessibilityRole="button" accessibilityLabel={t('quranSearch.clear')}>
              <Icon name="close-circle" size={20} color="textMuted" />
            </Pressable>
          ) : null}
        </View>
        {searched && ready ? (
          <>
            {found.topics.some((x) => x.topic.support) ? <Support /> : null}
            {found.answer ? <AnswerCard answer={found.answer} onOpenAyah={openAyah} /> : null}
            {found.corrected ? <Text color="textMuted">{t('quranSearch.corrected', { query: found.corrected })}</Text> : null}
            {found.surahs.map((s) => (
              <SurahRow key={s.number} surah={s} onOpen={() => openAyah(s.start)} />
            ))}
            {found.topics.map(({ topic, passages }) => (
              <TopicCard key={topic.id} topic={topic} passages={passages} hasResults={found.ayat.length + found.hadith.length > 0} onOpen={openAyah} />
            ))}
            {found.ayat.length && found.hadith.length ? (
              <SegmentedControl
                options={[
                  { value: 'all', label: t('quranSearch.all') },
                  { value: 'quran', label: t('quranSearch.quran') },
                  { value: 'hadith', label: t('ask.hadith') },
                ]}
                value={filter}
                onChange={setFilter}
                accessibilityLabel={t('quranSearch.show')}
              />
            ) : null}
          </>
        ) : null}
      </View>
    );

  const askDeen = searched && source === null && isSupabaseConfigured && (
    <Button variant="secondary" label={t('quranSearch.askDeen')} onPress={() => router.push({ pathname: '/ask', params: { q: searched } })} />
  );

  const empty = !ready || source !== null ? undefined : searched ? (
    <Text color="textMuted" align="center" style={styles.message}>
      {t(filter === 'all' ? 'quranSearch.noResults' : 'quranSearch.noneHere')}
    </Text>
  ) : (
    <View style={styles.examples}>
      <Text color="textMuted">{t('quranSearch.intro')}</Text>
      <Text variant="label" color="textMuted">
        {t('quranSearch.tryThese')}
      </Text>
      <View style={styles.chips}>
        {EXAMPLES.map((example) => (
          <Pressable
            key={example}
            onPress={() => pick(example)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.example, { backgroundColor: pressed ? colors.surfacePressed : colors.surface, borderColor: colors.border }]}>
            <Text style={{ writingDirection: isArabicScript(example) ? 'rtl' : 'ltr' }}>{example}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  const renderRow = ({ item }: { item: Row }) => {
    if (item.type === 'heading')
      return (
        <View style={styles.sectionHead}>
          <Text variant="heading" accessibilityRole="header" style={styles.fill}>
            {t(item.of === 'quran' ? 'quranSearch.fromQuran' : 'quranSearch.fromHadith')}
          </Text>
          {item.more ? (
            <Pressable onPress={() => setFilter(item.of)} accessibilityRole="button" style={styles.seeAll}>
              <Text variant="caption" color="primary" style={styles.strong}>
                {t('quranSearch.seeAll', { count: item.count })}
              </Text>
            </Pressable>
          ) : null}
        </View>
      );
    if (item.type === 'hadith') {
      const { id, language } = item.hadith;
      const [title, text, grade, collection] = search.data!.hadith[language]![id];
      const reader: HadithLanguage = translationId === 'ur' || translationId === 'hi' ? translationId : 'en';
      return (
        <HadithCard
          language={language}
          title={title}
          text={text}
          grade={grade}
          collection={collection}
          link={hadithLink(language, id)}
          isMatch={matchers[language]}
          other={<OtherText id={id} language={language === 'ar' ? reader : 'ar'} />}
        />
      );
    }
    const { index, kind, note } = item.ayah;
    const marked = kind !== 'meaning';
    return (
      <ResultCard
        index={index}
        arabic={arabic.data![index]}
        translation={translation.data![index]}
        translationId={translationId}
        // Only a subject has passages; a place or a surah needs no reason.
        kind={source !== null || (kind === 'topic' && !found?.topics.length) ? undefined : kind}
        arabicMatch={marked ? matchers.ar : undefined}
        translationMatch={marked ? translationMatch : undefined}
        note={note && { ...note, isMatch: matchers[note.language] }}
        onOpen={() => openAyah(index)}
        onSimilar={() => showSimilar(index)}
      />
    );
  };

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ title: t(source !== null ? 'quranSearch.similarTitle' : 'quranSearch.title') }} />
      {error ? (
        <ErrorState message={String(error)} />
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(r) => (r.type === 'heading' ? r.of : r.type === 'ayah' ? `q${r.ayah.index}` : `h${r.hadith.language}${r.hadith.id}`)}
          renderItem={renderRow}
          ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
          ListHeaderComponent={header}
          ListEmptyComponent={ready ? empty : <LoadingState label={t('quranSearch.preparing')} />}
          ListFooterComponent={
            ready && (searched || source !== null) ? (
              <View style={styles.footer}>
                {askDeen || null}
                <Text variant="caption" color="textMuted" align="center">
                  {t('quranSearch.note')}
                </Text>
              </View>
            ) : undefined
          }
          initialNumToRender={6}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + spacing.xl }]}
        />
      )}
    </View>
  );
}

/** The hadith in Arabic, or for an Arabic one in the reader's language; read from storage once opened. */
function OtherText({ id, language }: { id: string; language: HadithLanguage }) {
  const text = useHadithTexts(language).data?.[id]?.[1];
  if (!text) return null;
  if (language === 'ar')
    return (
      <ArabicText size={20} accessibilityLanguage="ar">
        {text}
      </ArabicText>
    );
  const rtl = isArabicScript(text);
  return (
    <Text accessibilityLanguage={language} style={{ writingDirection: rtl ? 'rtl' : 'ltr', textAlign: rtl ? 'right' : 'left' }}>
      {text}
    </Text>
  );
}

/** For a search that may come from someone in danger: people to talk to, before anything else. */
function Support() {
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <View style={[styles.support, { backgroundColor: colors.accentMuted }]}>
      <Text variant="bodyStrong">{t('quranSearch.supportTitle')}</Text>
      <Text>{t('quranSearch.supportBody')}</Text>
      <Button label={t('quranSearch.supportLink')} onPress={() => void openBrowserAsync('https://findahelpline.com')} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  strong: { fontWeight: '700' },
  list: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: spacing.lg },
  headerBlock: { gap: spacing.md, paddingBottom: spacing.md },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.md, paddingStart: spacing.md },
  input: { flex: 1, minHeight: MIN_TOUCH, fontSize: 16 },
  clear: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', minHeight: MIN_TOUCH },
  seeAll: { minHeight: MIN_TOUCH, justifyContent: 'center', paddingStart: spacing.md },
  support: { padding: spacing.lg, gap: spacing.md, borderRadius: radius.lg },
  message: { padding: spacing.xl },
  examples: { gap: spacing.md, paddingTop: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  example: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, minHeight: 40, justifyContent: 'center' },
  footer: { paddingTop: spacing.xl, paddingHorizontal: spacing.md, gap: spacing.lg },
});
