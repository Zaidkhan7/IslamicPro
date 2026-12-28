import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import verses from '@/content/quran/daily.json';
import { locateAyah } from '@/features/quran/quran';
import { useTranslationText } from '@/features/quran/hooks';
import { useQuranSettings } from '@/features/quran/store';
import { isBundled, useTranslation } from '@/features/quran/translations';
import { useI18n } from '@/i18n';
import { fonts, spacing, useTheme } from '@/theme';
import { ArabicText, Card, Icon, StarOrnament, Text } from '@/ui';

const dayNumber = (d: Date) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);

/** A short ayah that changes daily, copied from the verified text by scripts/build-quran.mjs. */
export function VerseOfTheDay({ date }: { date: Date }) {
  const { t } = useI18n();
  const { colors, textScale } = useTheme();
  const id = useQuranSettings((s) => s.translation);
  const verse = verses[dayNumber(date) % verses.length];
  const { surah, ayah } = locateAyah(verse.index);
  // The bundled translations come with the verse; a downloaded one is read from the phone.
  const language = isBundled(id) ? id : 'en';
  const downloaded = useTranslationText(id, !isBundled(id)).data?.[verse.index];
  const chosen = useTranslation(id);
  const meaning = downloaded || verse[language];
  const reference = `${surah.number}:${ayah}`;

  return (
    <Card
      onPress={() =>
        router.push({
          pathname: '/quran/[kind]/[id]',
          // `peek` keeps the reader's own place in "Continue Reading".
          params: { kind: 'surah', id: String(surah.number), translation: '1', at: String(verse.index), peek: '1' },
        })
      }
      accessibilityLabel={`${t('home.verseOfDay')}, ${reference}. ${meaning}`}
      style={{ borderWidth: 1, borderColor: colors.accent }}>
      <View style={styles.row}>
        <StarOrnament color={colors.accent} size={42} />
        <View style={styles.texts}>
          <Text variant="bodyStrong">{t('home.verseOfDay')}</Text>
          <ArabicText size={22} align="center" accessibilityLanguage="ar">
            {verse.arabic}
          </ArabicText>
          <Text
            variant="caption"
            align="center"
            accessibilityLanguage={downloaded ? chosen.language : language}
            style={
              id === 'ur'
                ? { writingDirection: 'rtl', fontFamily: fonts.arabic, fontSize: 17 * textScale, lineHeight: 30 * textScale }
                : { writingDirection: downloaded && chosen.rtl ? 'rtl' : 'ltr' }
            }>
            {meaning}
          </Text>
          <Text variant="caption" color="textMuted" align="center">
            ({reference})
          </Text>
        </View>
        <Icon name="chevron-forward" size={18} color="accent" />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  texts: { flex: 1, gap: spacing.xs },
});
