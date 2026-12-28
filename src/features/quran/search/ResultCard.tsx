import { Pressable, StyleSheet, View } from 'react-native';

import { locateAyah } from '@/features/quran/quran';
import { TRANSLATIONS, useTranslation } from '@/features/quran/translations';
import { useI18n } from '@/i18n';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { ArabicText, Card, Icon, Text } from '@/ui';

import type { Language } from './engine';
import type { FoundAyah } from './finder';
import { Marked } from './Marked';

const KIND_LABEL = {
  line: 'quranSearch.kindLine',
  words: 'quranSearch.kindWords',
  both: 'quranSearch.kindBoth',
  meaning: 'quranSearch.kindMeaning',
  topic: 'quranSearch.kindTopic',
  note: 'quranSearch.kindNote',
  source: 'quranSearch.kindSource',
} as const;

interface Props {
  index: number;
  arabic: string;
  translation: string;
  translationId: string;
  kind?: FoundAyah['kind'];
  arabicMatch?: (word: string) => boolean;
  translationMatch?: (word: string) => boolean;
  /** The part of a translator's footnote on this ayah that matched. */
  note?: { text: string; language: Language; isMatch?: (word: string) => boolean };
  onOpen: () => void;
  onSimilar?: () => void;
}

/** One ayah found by search: where it is, why it matched, its text and meaning. */
export function ResultCard({ index, arabic, translation, translationId, kind, arabicMatch, translationMatch, note, onOpen, onSimilar }: Props) {
  const { t, isRTL } = useI18n();
  const { colors } = useTheme();
  const { surah, ayah } = locateAyah(index);
  const { rtl, language } = useTranslation(translationId);
  const where = t('quran.ayahRef', { surah: isRTL ? surah.arabic : surah.name, ayah });

  return (
    <Card padded={false}>
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`${where}. ${translation}`}
        accessibilityHint={t('quranSearch.opensAyah')}
        style={({ pressed }) => [styles.body, pressed && { backgroundColor: colors.surfacePressed }]}>
        <View style={styles.top}>
          <Text variant="caption" color="accent" style={styles.where}>
            {where} · {surah.number}:{ayah}
          </Text>
          {kind ? (
            <View style={[styles.chip, { backgroundColor: kind === 'meaning' ? colors.accentMuted : colors.primaryMuted }]}>
              <Text variant="label" color={kind === 'meaning' ? 'accent' : 'primary'}>
                {t(KIND_LABEL[kind])}
              </Text>
            </View>
          ) : null}
        </View>
        <ArabicText size={23} mushaf accessibilityLanguage="ar">
          <Marked text={arabic} isMatch={arabicMatch} />
        </ArabicText>
        <Text style={{ writingDirection: rtl ? 'rtl' : 'ltr', textAlign: rtl ? 'right' : 'left' }} accessibilityLanguage={language}>
          <Marked text={translation} isMatch={translationMatch} />
        </Text>
        {note ? (
          <View style={[styles.note, { backgroundColor: colors.surfaceAlt }]}>
            <Text variant="label" color="textMuted">
              {t('quranSearch.footnote', { translator: note.language === 'ar' ? '' : TRANSLATIONS[note.language].translator })}
            </Text>
            <Text
              variant="caption"
              accessibilityLanguage={note.language}
              style={{ writingDirection: note.language === 'ur' ? 'rtl' : 'ltr', textAlign: note.language === 'ur' ? 'right' : 'left' }}>
              <Marked text={note.text} isMatch={note.isMatch} />
            </Text>
          </View>
        ) : null}
      </Pressable>
      {onSimilar ? (
        <Pressable
          onPress={onSimilar}
          accessibilityRole="button"
          accessibilityLabel={`${t('quranSearch.similar')}: ${where}`}
          style={({ pressed }) => [styles.similar, { borderTopColor: colors.border }, pressed && { backgroundColor: colors.surfacePressed }]}>
          <Icon name="git-compare-outline" size={17} color="primary" />
          <Text variant="caption" color="primary" style={styles.similarText}>
            {t('quranSearch.similar')}
          </Text>
          <Icon name="chevron-forward" size={16} color="primary" />
        </Pressable>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  body: { padding: spacing.lg, gap: spacing.sm, borderRadius: radius.lg },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  where: { flex: 1, fontWeight: '700' },
  note: { padding: spacing.md, gap: spacing.xs, borderRadius: radius.md },
  chip: { paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.pill },
  similar: { minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.lg, borderTopWidth: StyleSheet.hairlineWidth },
  similarText: { flex: 1, fontWeight: '600' },
});
