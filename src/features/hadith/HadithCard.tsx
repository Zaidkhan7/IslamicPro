import { openBrowserAsync } from 'expo-web-browser';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { isArabicScript } from '@/features/quran/search/engine';
import { Marked } from '@/features/quran/search/Marked';
import { useI18n } from '@/i18n';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { ArabicText, Card, Icon, Text } from '@/ui';

const direction = (text: string) => ({ writingDirection: isArabicScript(text) ? 'rtl' : 'ltr', textAlign: isArabicScript(text) ? 'right' : 'left' }) as const;

interface Props {
  language: string;
  text: string;
  collection: string;
  grade: string;
  link: string;
  /** Shown above the text when it does not already open with it. */
  title?: string;
  isMatch?: (word: string) => boolean;
  /** The same hadith in another language, shown once the card is opened. */
  other?: ReactNode;
}

/** One hadith, word for word, with its collection, grade and source. */
export function HadithCard({ language, text, collection, grade, link, title, isMatch, other }: Props) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const body = <Marked text={text} isMatch={isMatch} />;
  return (
    <Card padded={false}>
      <Pressable
        onPress={() => setExpanded(!expanded)}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        style={({ pressed }) => [styles.body, pressed && { backgroundColor: colors.surfacePressed }]}>
        <Text variant="caption" color="accent" style={[styles.strong, direction(collection)]}>
          {t('ask.hadith')} · {collection} · {grade}
        </Text>
        {title && !text.startsWith(title.slice(0, 40)) ? (
          <Text variant="bodyStrong" accessibilityLanguage={language} style={direction(title)}>
            <Marked text={title} isMatch={isMatch} />
          </Text>
        ) : null}
        {expanded ? other : null}
        {language === 'ar' ? (
          <ArabicText size={20} accessibilityLanguage="ar" numberOfLines={expanded ? undefined : 5}>
            {body}
          </ArabicText>
        ) : (
          <Text accessibilityLanguage={language} numberOfLines={expanded ? undefined : 5} style={direction(text)}>
            {body}
          </Text>
        )}
        <Text variant="caption" color="primary" style={styles.strong}>
          {t(expanded ? 'ask.showLess' : language === 'ar' ? 'quranSearch.showTranslation' : 'ask.showAll')}
        </Text>
      </Pressable>
      <Pressable onPress={() => void openBrowserAsync(link)} accessibilityRole="link" style={[styles.link, { borderTopColor: colors.border }]}>
        <Icon name="open-outline" size={16} color="primary" />
        <Text variant="caption" color="primary">
          HadeethEnc.com
        </Text>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  body: { padding: spacing.lg, gap: spacing.sm, borderRadius: radius.lg },
  strong: { fontWeight: '700' },
  link: { minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.lg, borderTopWidth: StyleSheet.hairlineWidth },
});
