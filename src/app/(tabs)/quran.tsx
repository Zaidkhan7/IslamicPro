import { Link, router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ContinueCard } from '@/features/quran/components/ContinueCard';
import { ReadingModeSheet } from '@/features/quran/components/ReadingModeSheet';
import { SectionRow } from '@/features/quran/components/SectionRow';
import { getSectionRange, locateAyah, matchesSearch, PARAS, SURAHS, type SectionKind } from '@/features/quran/quran';
import { scriptOf } from '@/features/quran/search/finder';
import { useQuranSearch } from '@/features/quran/search/useQuranSearch';
import { useQuranSettings } from '@/features/quran/store';
import { useI18n } from '@/i18n';
import { MIN_TOUCH, palette, radius, spacing, useTheme } from '@/theme';
import { Icon, MushafArch, SegmentedControl, Text } from '@/ui';

interface Section {
  kind: SectionKind;
  number: number;
  title: string;
  subtitle: string;
  arabic?: string;
}

const openReader = (kind: SectionKind, number: number, withTranslation: boolean, at?: number) =>
  router.push({
    pathname: '/quran/[kind]/[id]',
    params: { kind, id: String(number), ...(withTranslation ? { translation: '1' } : {}), ...(at === undefined ? {} : { at: String(at) }) },
  });

/** Quran home: continue reading, or browse and search by surah or para, then choose how to read. */
export default function QuranScreen() {
  const { t, isRTL } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [kind, setKind] = useState<SectionKind>('surah');
  const [selected, setSelected] = useState<Section | null>(null);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const lastRead = useQuranSettings((s) => s.lastRead);
  // Builds the ayah search index while the user types, so results open quickly.
  useQuranSearch(scriptOf(query), searching);

  const surahs = SURAHS.filter((s) => matchesSearch(query, s.number, [s.name, s.meaning, s.arabic])).map((s): Section => {
    const details = `${t(s.revelation === 'meccan' ? 'quran.meccan' : 'quran.medinan')} · ${t('quran.ayahCount', { count: s.ayahs })}`;
    return {
      kind: 'surah',
      number: s.number,
      title: isRTL ? s.arabic : s.name,
      subtitle: isRTL ? details : `${s.meaning} · ${details}`,
      arabic: isRTL ? undefined : s.arabic,
    };
  });
  const paras = PARAS.filter((p) => matchesSearch(query, p.number, [p.arabic])).map((p): Section => {
    const { surah, ayah } = locateAyah(p.start);
    const range = getSectionRange('para', p.number);
    const from = t('quran.startsAt', { surah: isRTL ? surah.arabic : surah.name, ayah });
    return {
      kind: 'para',
      number: p.number,
      title: t('quran.paraNumber', { number: p.number }),
      subtitle: `${from} · ${t('quran.ayahCount', { count: range ? range.end - range.start : 0 })}`,
      arabic: p.arabic,
    };
  });
  const sections = kind === 'surah' ? surahs : paras;

  const searchAyat = () => {
    if (query.trim()) router.push({ pathname: '/quran/search', params: { q: query.trim() } });
  };

  const toggleSearch = () => {
    setSearching(!searching);
    setQuery('');
  };

  const resume = () => {
    if (lastRead) openReader(lastRead.kind, lastRead.number, lastRead.withTranslation, lastRead.index);
    else setSelected(surahs[0]);
  };

  const open = (withTranslation: boolean) => {
    if (!selected) return;
    setSelected(null);
    openReader(selected.kind, selected.number, withTranslation);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background, paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        {searching ? (
          <TextInput
            autoFocus
            value={query}
            onChangeText={setQuery}
            placeholder={t('quran.searchPlaceholder')}
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={t('quran.search')}
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={searchAyat}
            style={[styles.input, { color: colors.text, backgroundColor: colors.surfaceAlt, textAlign: isRTL ? 'right' : 'left' }]}
          />
        ) : (
          <Text variant="title" accessibilityRole="header" style={{ flex: 1 }}>
            {t('quran.title')}
          </Text>
        )}
        <Pressable onPress={toggleSearch} style={styles.headerButton} accessibilityRole="button" accessibilityLabel={searching ? t('common.close') : t('quran.search')}>
          <Icon name={searching ? 'close' : 'search'} size={24} />
        </Pressable>
      </View>

      <FlatList
        key={kind}
        data={sections}
        keyExtractor={(s) => String(s.number)}
        renderItem={({ item }) => (
          <SectionRow number={item.number} title={item.title} subtitle={item.subtitle} arabic={item.arabic} onPress={() => setSelected(item)} />
        )}
        initialNumToRender={10}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 110 }]}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            {searching && query.trim() ? (
              <Pressable
                onPress={searchAyat}
                accessibilityRole="button"
                style={({ pressed }) => [styles.ayatRow, { backgroundColor: pressed ? colors.surfacePressed : colors.primaryMuted }]}>
                <Icon name="sparkles-outline" size={22} color="primary" />
                <View style={{ flex: 1 }}>
                  <Text variant="bodyStrong" color="primary" numberOfLines={2}>
                    {t('quranSearch.searchAyat', { query: query.trim() })}
                  </Text>
                  <Text variant="caption" color="textMuted">
                    {t('quranSearch.searchAyatHint')}
                  </Text>
                </View>
                <Icon name="chevron-forward" size={18} color="primary" />
              </Pressable>
            ) : null}
            {searching ? null : (
              <View>
                <MushafArch height={176} gold={palette.gold500} tint={colors.highlight} page={palette.ivory} />
                <View style={styles.continue}>
                  <ContinueCard lastRead={lastRead} onPress={resume} />
                </View>
              </View>
            )}
            <SegmentedControl
              options={[
                { value: 'surah', label: t('quran.surahs') },
                { value: 'para', label: t('quran.paras') },
              ]}
              value={kind}
              onChange={setKind}
              accessibilityLabel={t('quran.browseBy')}
            />
          </View>
        }
        ListEmptyComponent={
          <Text color="textMuted" align="center" style={{ padding: spacing.xl }}>
            {t('quran.noResults')}
          </Text>
        }
        ListFooterComponent={
          <Link href="https://tanzil.net" style={styles.credit}>
            <Text variant="caption" color="textMuted">
              {t('quran.sourceCredit')}
            </Text>
          </Link>
        }
      />
      <ReadingModeSheet title={selected?.title ?? null} onSelect={open} onClose={() => setSelected(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { width: '100%', maxWidth: 720, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingStart: spacing.lg, paddingEnd: spacing.sm },
  headerButton: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, minHeight: 44, borderRadius: radius.md, paddingHorizontal: spacing.md, fontSize: 16 },
  list: { width: '100%', maxWidth: 720, alignSelf: 'center', paddingHorizontal: spacing.lg },
  listHeader: { gap: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.md },
  // The card overlaps the foot of the arch.
  continue: { marginTop: -spacing.md },
  credit: { paddingVertical: spacing.lg, textAlign: 'center' },
  ayatRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.md, minHeight: MIN_TOUCH },
});
