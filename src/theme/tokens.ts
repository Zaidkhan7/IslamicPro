/**
 * Design tokens. Calm, respectful palette: soft greens, deep blues, gold accents.
 * All colour pairs used for text meet WCAG AA contrast on their surfaces.
 */
export const palette = {
  emerald950: '#062A20',
  emerald900: '#0B3B2E',
  emerald700: '#11634B',
  emerald500: '#1F8A68',
  emerald300: '#7CC4A6',
  emerald100: '#DCEFE6',
  navy950: '#060E1C',
  navy900: '#0A1628',
  navy800: '#0F2038',
  navy700: '#172C4A',
  navy600: '#22395C',
  gold600: '#A8823E',
  gold500: '#C9A45C',
  gold300: '#E3C98E',
  ivory: '#F8F5EE',
  sand: '#EFE9DC',
  white: '#FFFFFF',
  danger: '#C2413B',
  dangerDark: '#F08A84',
} as const;

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  surfacePressed: string;
  border: string;
  text: string;
  textMuted: string;
  textInverse: string;
  primary: string;
  primaryMuted: string;
  onPrimary: string;
  accent: string;
  accentMuted: string;
  danger: string;
  heroFrom: string;
  heroTo: string;
  heroText: string;
  heroMuted: string;
  tabBar: string;
  overlay: string;
  /** Home header sky gradient and skyline silhouette. */
  skyFrom: string;
  skyTo: string;
  /** Middle of the sky and the warm band above the skyline. */
  skyMid: string;
  skyGlow: string;
  skyline: string;
  /** Highlight for the next prayer. */
  highlight: string;
}

export const lightColors: ThemeColors = {
  background: '#FAF3E6',
  surface: '#FEFAF2',
  surfaceAlt: '#F3EBDB',
  surfacePressed: '#EBE1CD',
  border: '#E9DFCB',
  text: '#1C2A22',
  textMuted: '#5E6B62',
  textInverse: palette.white,
  primary: '#12523A',
  primaryMuted: '#E1EAD2',
  onPrimary: palette.white,
  accent: '#A8823E',
  accentMuted: '#F3EAD5',
  danger: palette.danger,
  heroFrom: '#17603F',
  heroTo: '#0A3A28',
  heroText: palette.white,
  heroMuted: 'rgba(255,255,255,0.8)',
  tabBar: '#FDF8EE',
  overlay: 'rgba(6,14,28,0.45)',
  skyFrom: '#1B5A50',
  skyMid: '#3F7768',
  skyGlow: '#F0CDA0',
  skyTo: '#FAF3E6',
  skyline: '#2F6A50',
  highlight: '#D2DFBC',
};

export const darkColors: ThemeColors = {
  background: palette.navy950,
  surface: palette.navy900,
  surfaceAlt: palette.navy800,
  surfacePressed: palette.navy700,
  border: '#1E3150',
  text: '#ECEFF3',
  textMuted: '#A3B0C2',
  textInverse: palette.navy950,
  primary: palette.emerald300,
  primaryMuted: 'rgba(124,196,166,0.16)',
  onPrimary: palette.navy950,
  accent: palette.gold300,
  accentMuted: 'rgba(227,201,142,0.14)',
  danger: palette.dangerDark,
  heroFrom: palette.navy700,
  heroTo: palette.emerald950,
  heroText: palette.white,
  heroMuted: 'rgba(255,255,255,0.75)',
  tabBar: 'rgba(10,22,40,0.97)',
  overlay: 'rgba(0,0,0,0.6)',
  skyFrom: palette.navy700,
  skyMid: palette.navy800,
  skyGlow: '#3A3B4A',
  skyTo: palette.navy950,
  skyline: palette.emerald300,
  highlight: 'rgba(124,196,166,0.2)',
};

export const spacing = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
export const radius = { sm: 8, md: 14, lg: 20, xl: 28, pill: 999 } as const;

/** Minimum touch target (WCAG / platform guidelines). */
export const MIN_TOUCH = 48;

export const fonts = {
  arabic: 'Amiri_400Regular',
  arabicBold: 'Amiri_700Bold',
  /** IndoPak Nastaleeq, for the mushaf text only: it draws that text's ayah-number signs. */
  quran: 'IndopakNastaleeq',
} as const;

export const typeScale = {
  display: { fontSize: 40, lineHeight: 46, fontWeight: '700' },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700' },
  heading: { fontSize: 19, lineHeight: 25, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 23, fontWeight: '400' },
  bodyStrong: { fontSize: 16, lineHeight: 23, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '600', letterSpacing: 0.6 },
} as const;

export type TypeVariant = keyof typeof typeScale;
