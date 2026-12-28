import { getLocales } from 'expo-localization';
import { openBrowserAsync } from 'expo-web-browser';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, SectionList, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useQuranSettings } from '@/features/quran/store';
import { BUNDLED_KEYS, isBundled, useInstalledTranslations, type Translation } from '@/features/quran/translations';
import { useCatalogue, type CatalogueEntry } from '@/features/quran/translations/catalogue';
import { cancelDownload, downloadTranslation, removeTranslation, useDownloads } from '@/features/quran/translations/downloads';
import { languageName } from '@/features/quran/translations/languages';
import { useI18n } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { Button, Icon, Text, type IconName } from '@/ui';

type Row = { type: 'installed'; translation: Translation; update?: CatalogueEntry } | { type: 'available'; entry: CatalogueEntry };

const DEVICE_LANGUAGES = new Set(getLocales().map((l) => l.languageCode));

const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const megabytes = (bytes: number) => (bytes / 1_000_000).toFixed(1);

/** Choose the translation to read, and download others from QuranEnc. */
export default function TranslationsScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const selected = useQuranSettings((s) => s.translation);
  const select = useQuranSettings((s) => s.setTranslation);
  const installed = useInstalledTranslations();
  const catalogue = useCatalogue();

  const q = fold(query.trim());
  const matches = (language: string, translator: string) => {
    const { english, native } = languageName(language);
    return !q || [english, native, translator, language].some((s) => fold(s).includes(q));
  };
  const onPhone = new Set(installed.map((i) => i.id));
  const available = (catalogue.data ?? []).filter((e) => !BUNDLED_KEYS.has(e.key) && !onPhone.has(e.key) && matches(e.language, e.translator));
  const suggested = q ? [] : available.filter((e) => DEVICE_LANGUAGES.has(e.language));
  const others = available.filter((e) => !suggested.includes(e));
  const toRow = (entry: CatalogueEntry): Row => ({ type: 'available', entry });

  const sections: { key: string; title: string; data: Row[] }[] = [
    {
      key: 'installed',
      title: t('translations.onPhone'),
      data: installed
        .filter((i) => matches(i.language, i.translator))
        .map((translation): Row => {
          const latest = isBundled(translation.id) ? undefined : catalogue.data?.find((e) => e.key === translation.id);
          return { type: 'installed', translation, update: latest && latest.version !== translation.version ? latest : undefined };
        }),
    },
    { key: 'suggested', title: t('translations.suggested'), data: suggested.map(toRow) },
    { key: 'available', title: t('translations.available'), data: others.map(toRow) },
  ].filter((s) => s.data.length > 0);

  const download = async (entry: CatalogueEntry) => {
    // Read it at once, as that is why it was downloaded.
    if (await downloadTranslation(entry)) select(entry.key);
  };
  const remove = (translation: Translation) =>
    Alert.alert(t('translations.removeTitle'), `${translation.label} · ${translation.translator}`, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('translations.remove'),
        style: 'destructive',
        onPress: () => {
          if (selected === translation.id) select('en');
          removeTranslation(translation.id);
        },
      },
    ]);

  return (
    <SectionList
      style={{ backgroundColor: colors.background }}
      sections={sections}
      keyExtractor={(row) => (row.type === 'installed' ? row.translation.id : row.entry.key)}
      stickySectionHeadersEnabled={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + spacing.xl }]}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text color="textMuted">{t('translations.intro')}</Text>
          <View style={[styles.inputRow, { backgroundColor: colors.surfaceAlt }]}>
            <Icon name="search" size={20} color="textMuted" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t('translations.search')}
              placeholderTextColor={colors.textMuted}
              accessibilityLabel={t('translations.search')}
              autoCorrect={false}
              clearButtonMode="while-editing"
              style={[styles.input, { color: colors.text }]}
            />
          </View>
        </View>
      }
      renderSectionHeader={({ section }) => (
        <Text variant="label" color="textMuted" accessibilityRole="header" style={styles.sectionTitle}>
          {section.title}
        </Text>
      )}
      renderItem={({ item }) =>
        item.type === 'installed' ? (
          <InstalledRow
            translation={item.translation}
            selected={item.translation.id === selected}
            onSelect={() => select(item.translation.id)}
            onUpdate={item.update && (() => void downloadTranslation(item.update!))}
            onRemove={isBundled(item.translation.id) ? undefined : () => remove(item.translation)}
          />
        ) : (
          <AvailableRow entry={item.entry} onDownload={() => void download(item.entry)} />
        )
      }
      ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
      ListFooterComponent={
        <View style={styles.footer}>
          {catalogue.isPending ? (
            <ActivityIndicator color={colors.primary} />
          ) : catalogue.isError ? (
            <>
              <Text color="textMuted" align="center">
                {t('translations.offline')}
              </Text>
              <Button label={t('common.retry')} variant="secondary" onPress={() => void catalogue.refetch()} />
            </>
          ) : sections.length === 0 ? (
            <Text color="textMuted" align="center">
              {t('translations.noResults')}
            </Text>
          ) : null}
          <Text variant="caption" color="textMuted" align="center" accessibilityRole="link" onPress={() => void openBrowserAsync('https://quranenc.com')}>
            {t('translations.credit')}
          </Text>
        </View>
      }
    />
  );
}

function Names({ language, translator, detail, danger }: { language: string; translator: string; detail?: string; danger?: boolean }) {
  const { english, native } = languageName(language);
  return (
    <View style={styles.names}>
      <Text variant="bodyStrong">{native === english ? english : `${native} · ${english}`}</Text>
      <Text variant="caption" color="textMuted">
        {translator}
      </Text>
      {detail ? (
        <Text variant="caption" color={danger ? 'danger' : 'textMuted'}>
          {detail}
        </Text>
      ) : null}
    </View>
  );
}

function RowButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.button, { opacity: pressed ? 0.6 : 1 }]}>
      <Icon name={icon} size={23} color="primary" />
    </Pressable>
  );
}

/** Spinner, percentage and stop button while a translation downloads. */
function Progress({ id, part }: { id: string; part: number }) {
  const { t } = useI18n();
  return (
    <>
      <Text variant="caption" color="primary" tabular>{`${Math.round(part * 100)}%`}</Text>
      <RowButton icon="close-circle-outline" label={t('translations.cancel')} onPress={() => cancelDownload(id)} />
    </>
  );
}

interface InstalledProps {
  translation: Translation;
  selected: boolean;
  onSelect: () => void;
  onUpdate?: () => void;
  onRemove?: () => void;
}

function InstalledRow({ translation, selected, onSelect, onUpdate, onRemove }: InstalledProps) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const progress = useDownloads((s) => s.progress[translation.id]);
  const failed = useDownloads((s) => s.failed[translation.id]);
  const detail = failed
    ? t('translations.failed')
    : translation.missing
      ? t('translations.incomplete', { count: translation.missing })
      : onUpdate
        ? t('translations.updateReady')
        : undefined;
  return (
    <View style={[styles.row, { backgroundColor: colors.surface, borderColor: selected ? colors.primary : colors.border }]}>
      <Pressable
        onPress={() => {
          haptics.select();
          onSelect();
        }}
        accessibilityRole="radio"
        accessibilityState={{ checked: selected }}
        style={styles.main}>
        <Icon name={selected ? 'radio-button-on' : 'radio-button-off'} size={22} color={selected ? 'primary' : 'textMuted'} />
        <Names language={translation.language} translator={translation.translator} detail={detail} danger={failed} />
      </Pressable>
      {progress !== undefined ? (
        <Progress id={translation.id} part={progress} />
      ) : (
        <>
          {onUpdate ? <RowButton icon="refresh-circle-outline" label={t('translations.update')} onPress={onUpdate} /> : null}
          {onRemove ? <RowButton icon="trash-outline" label={t('translations.remove')} onPress={onRemove} /> : null}
        </>
      )}
    </View>
  );
}

function AvailableRow({ entry, onDownload }: { entry: CatalogueEntry; onDownload: () => void }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const progress = useDownloads((s) => s.progress[entry.key]);
  const failed = useDownloads((s) => s.failed[entry.key]);
  const busy = progress !== undefined;
  return (
    <View style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Pressable
        onPress={onDownload}
        disabled={busy}
        accessibilityRole="button"
        accessibilityHint={t('translations.download')}
        accessibilityState={{ busy }}
        style={styles.main}>
        <Names
          language={entry.language}
          translator={entry.translator}
          detail={failed ? t('translations.failed') : t('translations.size', { size: megabytes(entry.size) })}
          danger={failed}
        />
      </Pressable>
      {busy ? <Progress id={entry.key} part={progress} /> : <RowButton icon="cloud-download-outline" label={t('translations.download')} onPress={onDownload} />}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { width: '100%', maxWidth: 720, alignSelf: 'center', paddingHorizontal: spacing.lg },
  header: { gap: spacing.md, paddingTop: spacing.sm },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.md, paddingHorizontal: spacing.md },
  input: { flex: 1, minHeight: MIN_TOUCH, fontSize: 16 },
  sectionTitle: { textTransform: 'uppercase', paddingTop: spacing.lg, paddingBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.md, borderWidth: 1, paddingEnd: spacing.xs, minHeight: MIN_TOUCH + 12 },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  names: { flex: 1, gap: 2 },
  button: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  footer: { gap: spacing.md, paddingTop: spacing.xl, alignItems: 'center' },
});
