import { useEffect, useState } from 'react';
import { openBrowserAsync } from 'expo-web-browser';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '@/i18n';
import { fonts, MIN_TOUCH, spacing, useTheme } from '@/theme';
import { ArabicText, Button, Card, ErrorState, Icon, LoadingState, Text } from '@/ui';

import { AudioBar } from '../audio/AudioBar';
import { ReciterSheet } from '../audio/ReciterSheet';
import { useRecitation } from '../audio/useRecitation';
import { useTranslationNotes, useTranslationText } from '../hooks';
import { locateAyah, mushafBasmala, needsBasmala, type AyahRange } from '../quran';
import { useQuranSettings } from '../store';
import { plainText, useTranslation } from '../translations';
import { SurahHeading } from './SurahHeading';
import { TranslationChips } from './TranslationChips';

export interface ReaderProps {
  range: AyahRange;
  /** The IndoPak text, whose ayat end with their own number signs. */
  arabic: string[];
  initialIndex: number;
  /** Called with the ayah being read. */
  onPosition: (index: number) => void;
}

/** One ayah at a time with its translation, in the language chosen by the reader. */
export function AyahReader({ range, arabic, initialIndex, onPosition }: ReaderProps) {
  const { t, isRTL } = useI18n();
  const { colors, textScale } = useTheme();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(initialIndex);
  useEffect(() => onPosition(index), [index, onPosition]);
  const recitation = useRecitation(range);
  const [choosingReciter, setChoosingReciter] = useState(false);

  // The ayah on show follows the recitation.
  const recited = recitation.index;
  if (recited !== null && recited !== index) setIndex(recited);

  const go = (next: number) => {
    setIndex(next);
    if (recitation.playing) recitation.play(next);
    else if (recitation.index !== null) recitation.stop();
  };
  const translationId = useQuranSettings((s) => s.translation);
  const translation = useTranslationText(translationId);
  const notes = useTranslationNotes(translationId).data?.[index];
  const showNotes = useQuranSettings((s) => s.showNotes);
  const setShowNotes = useQuranSettings((s) => s.setShowNotes);
  const { translator, rtl, version, source, language } = useTranslation(translationId);
  // Amiri suits Urdu; other scripts look best in the phone's own font.
  const fontFamily = language === 'ur' ? fonts.arabic : undefined;

  const { surah, ayah } = locateAyah(index);
  const basmala = needsBasmala(index) ? mushafBasmala(arabic) : null;
  const position = index - range.start + 1;
  const total = range.end - range.start;

  return (
    <View style={styles.fill}>
      <View style={[styles.column, styles.top]}>
        <TranslationChips />
        <View style={styles.progressRow}>
          <Text variant="caption" color="textMuted">
            {t('quran.ayahRef', { surah: isRTL ? surah.arabic : surah.name, ayah })}
          </Text>
          <Text variant="caption" color="textMuted" tabular>
            {t('quran.position', { position, total })}
          </Text>
        </View>
        <View style={[styles.track, { backgroundColor: colors.surfaceAlt }]}>
          <View style={[styles.bar, { backgroundColor: colors.primary, width: `${(position / total) * 100}%` }]} />
        </View>
      </View>

      {/* Keyed by ayah so that each one opens at the top. */}
      <ScrollView key={index} style={styles.fill} contentContainerStyle={[styles.column, styles.content]}>
        {ayah === 1 ? <SurahHeading surah={surah} basmala={basmala} mushaf /> : null}
        <Card>
          <ArabicText size={28} mushaf accessibilityLanguage="ar">
            {arabic[index]}
          </ArabicText>
        </Card>
        <Card tone="alt" style={{ gap: spacing.sm }}>
          <Text variant="label" color="textMuted">
            {t('quran.translationBy', { translator })}
          </Text>
          {translation.data ? (
            <Text
              accessibilityLanguage={language}
              style={
                rtl
                  ? { writingDirection: 'rtl', textAlign: 'right', fontFamily, fontSize: 21 * textScale, lineHeight: 38 * textScale }
                  : { writingDirection: 'ltr', textAlign: 'left', fontSize: 17 * textScale, lineHeight: 26 * textScale }
              }>
              {translation.data[index] || t('translations.notYet')}
            </Text>
          ) : translation.isError ? (
            <ErrorState onRetry={() => translation.refetch()} />
          ) : (
            <LoadingState />
          )}
          {notes ? (
            <View style={[styles.notes, { borderTopColor: colors.border }]}>
              <Pressable
                onPress={() => setShowNotes(!showNotes)}
                accessibilityRole="button"
                accessibilityState={{ expanded: showNotes }}
                style={styles.notesHeader}>
                <Text variant="label" color="primary">
                  {t('quran.footnotes')}
                </Text>
                <Icon name={showNotes ? 'chevron-up' : 'chevron-down'} size={16} color="primary" />
              </Pressable>
              {showNotes ? (
                <Text
                  color="textMuted"
                  accessibilityLanguage={language}
                  style={
                    rtl
                      ? { writingDirection: 'rtl', textAlign: 'right', fontFamily, fontSize: 17 * textScale, lineHeight: 31 * textScale }
                      : { writingDirection: 'ltr', textAlign: 'left', fontSize: 14 * textScale, lineHeight: 22 * textScale }
                  }>
                  {plainText(notes)}
                </Text>
              ) : null}
            </View>
          ) : null}
          <Text variant="caption" color="textMuted" accessibilityRole="link" onPress={() => void openBrowserAsync(source)}>
            {t('quran.translationSource', { version })}
          </Text>
        </Card>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.surface, paddingBottom: insets.bottom + spacing.md }]}>
        <View style={[styles.column, { gap: spacing.sm }]}>
          <AudioBar recitation={recitation} startAt={index} onChooseReciter={() => setChoosingReciter(true)} />
          <View style={styles.nav}>
            <View style={styles.fill}>
              <Button label={t('quran.previous')} variant="secondary" fullWidth disabled={position === 1} onPress={() => go(index - 1)} />
            </View>
            <View style={styles.fill}>
              <Button label={t('quran.next')} fullWidth disabled={position === total} onPress={() => go(index + 1)} />
            </View>
          </View>
        </View>
      </View>
      <ReciterSheet visible={choosingReciter} onClose={() => setChoosingReciter(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  column: { width: '100%', maxWidth: 720, alignSelf: 'center', paddingHorizontal: spacing.lg },
  top: { gap: spacing.sm, paddingVertical: spacing.sm },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  bar: { height: 4, borderRadius: 2 },
  content: { gap: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.xl },
  footer: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing.md },
  notes: { borderTopWidth: StyleSheet.hairlineWidth },
  notesHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minHeight: MIN_TOUCH },
  nav: { flexDirection: 'row', gap: spacing.md },
});
