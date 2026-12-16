import { useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { useSettings } from '@/features/settings/store';

import { darkColors, lightColors, radius, spacing } from './tokens';

export * from './tokens';

export function useTheme() {
  const system = useColorScheme();
  const mode = useSettings((s) => s.themeMode);
  const textScale = useSettings((s) => s.textScale);
  const arabicTextScale = useSettings((s) => s.arabicTextScale);
  const isDark = mode === 'system' ? system === 'dark' : mode === 'dark';

  return useMemo(
    () => ({
      isDark,
      colors: isDark ? darkColors : lightColors,
      spacing,
      radius,
      textScale,
      arabicTextScale,
    }),
    [isDark, textScale, arabicTextScale],
  );
}

export type AppTheme = ReturnType<typeof useTheme>;
