import { View } from 'react-native';

import { radius, spacing, useTheme } from '@/theme';
import { ArabicText } from '@/ui';

import type { Surah } from '../quran';

/** Surah name and, where the surah has one, the basmala above its first ayah. */
export function SurahHeading({ surah, basmala, mushaf }: { surah: Surah; basmala: string | null; mushaf?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ backgroundColor: colors.primaryMuted, borderRadius: radius.md, paddingVertical: spacing.xs }}>
        <ArabicText size={22} bold color="primary" align="center" accessibilityRole="header">
          {`سورة ${surah.arabic}`}
        </ArabicText>
      </View>
      {basmala ? (
        <ArabicText size={24} align="center" mushaf={mushaf} accessibilityLanguage="ar">
          {basmala}
        </ArabicText>
      ) : null}
    </View>
  );
}
