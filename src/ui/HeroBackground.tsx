import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { useTheme } from '@/theme';

/** Deep green gradient that fills a hero card. Place it first; the card clips the corners. */
export function HeroBackground() {
  const { colors } = useTheme();
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Defs>
        <LinearGradient id="hero" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={colors.heroFrom} />
          <Stop offset="1" stopColor={colors.heroTo} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#hero)" />
    </Svg>
  );
}
