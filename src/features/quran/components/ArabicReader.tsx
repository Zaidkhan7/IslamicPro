import { cloneElement, useEffect, useMemo, useState, type ReactElement } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text as RNText,
  View,
  type TextLayoutEvent,
  type TextProps as RNTextProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { ArabicText, Icon, Text, type IconName } from '@/ui';

import { locateAyah, mushafBasmala, needsBasmala, pageOf, toPages, type AyahRange } from '../quran';
import { AudioBar } from '../audio/AudioBar';
import { ReciterSheet } from '../audio/ReciterSheet';
import { useRecitation } from '../audio/useRecitation';
import type { ReaderProps } from './AyahReader';
import { PageFlipper, usePages, type PageSize } from './PageFlipper';
import { SurahHeading } from './SurahHeading';

const MAX_SIZE = 30;
/** Below this the page scrolls instead of shrinking further. */
const MIN_SIZE = 19;

interface Props extends ReaderProps {
  /** Opens the meaning of an ayah. */
  onMeaning: (index: number) => void;
}

/** Arabic text of a surah or para, one mushaf page at a time, turned like a book. */
export function ArabicReader({ range, arabic, initialIndex, onPosition, onMeaning }: Props) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const leaves = useMemo(() => toPages(range), [range]);
  const pages = usePages(
    leaves.length,
    leaves.findIndex((blocks) => initialIndex < blocks[blocks.length - 1].end),
  );
  const { page, turnTo } = pages;
  const [held, setHeld] = useState<number | null>(null);
  const recitation = useRecitation(range);
  const [choosingReciter, setChoosingReciter] = useState(false);

  const first = leaves[page][0].start;
  useEffect(() => onPosition(first), [first, onPosition]);

  // The page follows the recitation.
  const recited = recitation.index;
  useEffect(() => {
    if (recited === null) return;
    const target = leaves.findIndex((blocks) => recited >= blocks[0].start && recited < blocks[blocks.length - 1].end);
    if (target >= 0 && target !== page) turnTo(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- follows the recited ayah only
  }, [recited]);

  const openMeaning = (index: number) => {
    haptics.tap();
    setHeld(index);
    onMeaning(index);
  };

  return (
    <View style={styles.fill}>
      <PageFlipper
        pages={pages}
        snapshotKey={`${held}-${recited}`}
        renderPage={(p, size) => <MushafPage blocks={leaves[p]} arabic={arabic} size={size} held={held} recited={recited} onHold={openMeaning} />}
      />
      <View style={[styles.audio, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <AudioBar recitation={recitation} startAt={first} onChooseReciter={() => setChoosingReciter(true)} />
      </View>
      <ReciterSheet visible={choosingReciter} onClose={() => setChoosingReciter(false)} />
      {/* The book opens to the right, so "next" is on the left in every language. */}
      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border, paddingBottom: insets.bottom + spacing.xs }]}>
        <TurnButton icon="caret-back" label={t('quran.nextPage')} disabled={page === leaves.length - 1} onPress={() => turnTo(page + 1)} />
        <View style={styles.status}>
          <Text variant="caption" align="center" style={{ fontWeight: '600' }}>
            {t('quran.pageOf', { page: pageOf(first), position: page + 1, total: leaves.length })}
          </Text>
          <Text variant="caption" color="textMuted" align="center">
            {t('quran.holdHint')}
          </Text>
        </View>
        {page > 1 ? <TurnButton icon="play-skip-forward" label={t('quran.fromBeginning')} onPress={() => turnTo(0)} /> : null}
        <TurnButton icon="caret-forward" label={t('quran.previousPage')} disabled={page === 0} onPress={() => turnTo(page - 1)} />
      </View>
    </View>
  );
}

function TurnButton({ icon, label, disabled, onPress }: { icon: IconName; label: string; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [styles.button, { opacity: disabled ? 0.25 : pressed ? 0.6 : 1 }]}>
      <Icon name={icon} size={20} color="primary" />
    </Pressable>
  );
}

interface PageProps {
  blocks: AyahRange[];
  arabic: string[];
  size: PageSize;
  /** Ayah last held, kept marked so that the reader finds the place again. */
  held: number | null;
  /** Ayah being recited, marked while it plays. */
  recited: number | null;
  onHold: (index: number) => void;
}

/** One page, with the text sized to fit it; larger text settings make it scroll. */
function MushafPage({ blocks, arabic, size, held, recited, onHold }: PageProps) {
  const { colors } = useTheme();
  const [fontSize, setFontSize] = useState(MAX_SIZE);
  const [fitted, setFitted] = useState(false);

  const fit = (contentHeight: number) => {
    if (fitted) return;
    const available = size.height - 2 * FRAME;
    if (contentHeight <= available || fontSize <= MIN_SIZE) return setFitted(true);
    // Both line count and line height grow with the font size.
    const scaled = Math.floor(fontSize * Math.sqrt(available / contentHeight) * 2) / 2;
    setFontSize(Math.max(MIN_SIZE, Math.min(fontSize - 0.5, scaled)));
  };

  return (
    <View style={[styles.fill, { backgroundColor: colors.background, padding: spacing.sm }]}>
      {/* A double border, as printed round the pages of a mushaf. */}
      <View style={[styles.frame, { backgroundColor: colors.surface, borderColor: colors.accent }]}>
        <View style={[styles.inner, { borderColor: colors.accent }]}>
          <ScrollView
            alwaysBounceVertical={false}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={(_, height) => fit(height)}
            style={{ opacity: fitted ? 1 : 0 }}
            contentContainerStyle={styles.text}>
            {blocks.map((block) => {
              const { surah, ayah } = locateAyah(block.start);
              return (
                <View key={block.start} style={{ gap: spacing.xs }}>
                  {ayah === 1 ? (
                    <SurahHeading surah={surah} basmala={needsBasmala(block.start) ? mushafBasmala(arabic) : null} mushaf />
                  ) : null}
                  <RuledText rule={colors.accent}>
                    <ArabicText size={fontSize} mushaf align="justify" accessibilityLanguage="ar">
                      {arabic.slice(block.start, block.end).map((verse, n) => {
                        const index = block.start + n;
                        return (
                          <RNText
                            key={index}
                            onLongPress={() => onHold(index)}
                            suppressHighlighting
                            style={
                              recited === index
                                ? { backgroundColor: colors.accentMuted, color: colors.primary }
                                : held === index
                                  ? { backgroundColor: colors.highlight }
                                  : null
                            }>
                            {/* Each ayah ends with its own number sign, drawn by the mushaf font. */}
                            {`${verse} `}
                          </RNText>
                        );
                      })}
                    </ArabicText>
                  </RuledText>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

/** Draws a rule under every line of the text it holds, like the ruled lines of a mushaf page. */
function RuledText({ rule, children }: { rule: string; children: ReactElement<RNTextProps> }) {
  const [rules, setRules] = useState<number[]>([]);
  const onTextLayout = (e: TextLayoutEvent) => {
    const next = e.nativeEvent.lines.map((line) => Math.round(line.y + line.height));
    if (next.length !== rules.length || next.some((y, i) => y !== rules[i])) setRules(next);
  };
  return (
    <View>
      {cloneElement(children, { onTextLayout })}
      {rules.map((y, i) => (
        <View key={i} pointerEvents="none" style={[styles.rule, { top: y - 0.5, backgroundColor: rule }]} />
      ))}
    </View>
  );
}

/** Space between the edge of the screen area and the scrolling text, on each side. */
const FRAME = spacing.sm + 1.5 + 3 + 1;

const styles = StyleSheet.create({
  fill: { flex: 1 },
  frame: { flex: 1, width: '100%', maxWidth: 720, alignSelf: 'center', borderWidth: 1.5, borderRadius: radius.sm, padding: 3, overflow: 'hidden' },
  inner: { flex: 1, borderWidth: 1 },
  text: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, gap: spacing.sm },
  rule: { position: 'absolute', left: -spacing.md, right: -spacing.md, height: 1, opacity: 0.55 },
  footer: { flexDirection: 'row', direction: 'ltr', alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing.xs, paddingHorizontal: spacing.xs },
  status: { flex: 1 },
  audio: { paddingHorizontal: spacing.sm, paddingTop: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth },
  button: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
});
