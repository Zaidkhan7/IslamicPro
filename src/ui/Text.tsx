import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';

import { useI18n } from '@/i18n';
import { fonts, typeScale, useTheme, type ThemeColors, type TypeVariant } from '@/theme';

export interface TextProps extends RNTextProps {
  variant?: TypeVariant;
  color?: keyof ThemeColors;
  align?: TextStyle['textAlign'];
  /** Tabular numerals for times and counters so digits don't jitter. */
  tabular?: boolean;
}

export function Text({ variant = 'body', color = 'text', align, tabular, style, ...rest }: TextProps) {
  const { colors, textScale } = useTheme();
  const { isRTL } = useI18n();
  const base = typeScale[variant];
  return (
    <RNText
      maxFontSizeMultiplier={1.8}
      {...rest}
      style={[
        {
          ...base,
          fontSize: base.fontSize * textScale,
          lineHeight: base.lineHeight * textScale,
          color: colors[color],
          textAlign: align ?? 'auto',
          writingDirection: isRTL ? 'rtl' : 'ltr',
        },
        tabular && { fontVariant: ['tabular-nums'] },
        style,
      ]}
    />
  );
}

export interface ArabicTextProps extends RNTextProps {
  size?: number;
  color?: keyof ThemeColors;
  bold?: boolean;
  align?: TextStyle['textAlign'];
  /** Quran text in the IndoPak Nastaleeq script, which needs its own font. */
  mushaf?: boolean;
}

/**
 * Arabic text (Quran, duas, names). Always RTL regardless of UI language,
 * rendered in Amiri (or the mushaf font) with generous line height for diacritics.
 */
export function ArabicText({ size = 24, color = 'text', bold, align = 'right', mushaf, style, ...rest }: ArabicTextProps) {
  const { colors, arabicTextScale } = useTheme();
  const fontSize = size * arabicTextScale;
  return (
    <RNText
      maxFontSizeMultiplier={2}
      {...rest}
      style={[
        {
          fontFamily: mushaf ? fonts.quran : bold ? fonts.arabicBold : fonts.arabic,
          fontSize,
          lineHeight: fontSize * (mushaf ? 2.05 : 1.9),
          color: colors[color],
          textAlign: align,
          writingDirection: 'rtl',
        },
        style,
      ]}
    />
  );
}
