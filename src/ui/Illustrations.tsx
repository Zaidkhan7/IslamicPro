import { memo } from 'react';
import Svg, { G, Path } from 'react-native-svg';

/**
 * Decorative vector illustrations (no image assets, scale to any density).
 * All are hidden from screen readers.
 */

/** Onion dome sitting on `baseY`, centred at `cx`, half-width `r`, height `h`. */
function dome(cx: number, baseY: number, r: number, h: number): string {
  return [
    `M${cx - r},${baseY}`,
    `C${cx - r},${baseY - h * 0.7} ${cx - r * 0.25},${baseY - h * 0.85} ${cx},${baseY - h}`,
    `C${cx + r * 0.25},${baseY - h * 0.85} ${cx + r},${baseY - h * 0.7} ${cx + r},${baseY}`,
    'Z',
    // finial
    `M${cx - 0.8},${baseY - h} h1.6 v${-h * 0.18} h-1.6 Z`,
  ].join(' ');
}

function minaret(x: number, baseY: number, w: number, h: number): string {
  const top = baseY - h;
  const cap = w * 1.1;
  return [
    `M${x},${baseY} h${w} v${-h} h${-w} Z`, // shaft
    `M${x - w * 0.25},${top + h * 0.28} h${w * 1.5} v${-2.5} h${-w * 1.5} Z`, // balcony
    dome(x + w / 2, top, cap / 2, cap * 1.1),
  ].join(' ');
}

function mosque(cx: number, baseY: number, scale: number): string {
  const s = scale;
  return [
    `M${cx - 34 * s},${baseY} h${68 * s} v${-22 * s} h${-68 * s} Z`, // hall
    dome(cx, baseY - 22 * s, 22 * s, 30 * s), // main dome
    dome(cx - 24 * s, baseY - 22 * s, 8 * s, 12 * s),
    dome(cx + 24 * s, baseY - 22 * s, 8 * s, 12 * s),
    minaret(cx - 46 * s, baseY, 5 * s, 62 * s),
    minaret(cx + 41 * s, baseY, 5 * s, 62 * s),
  ].join(' ');
}

interface SkylineProps {
  color: string;
  width?: number | `${number}%`;
  height: number;
  opacity?: number;
}

/** Layered skyline of mosques and minarets, anchored to the bottom. */
export const MosqueSkyline = memo(function MosqueSkyline({ color, width = '100%', height, opacity = 1 }: SkylineProps) {
  const base = 120;
  return (
    <Svg width={width} height={height} viewBox="0 0 400 120" preserveAspectRatio="xMidYMax slice" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <G opacity={0.35 * opacity} fill={color}>
        <Path d={mosque(70, base, 0.75)} />
        <Path d={mosque(330, base, 0.8)} />
        <Path d={minaret(150, base, 4, 58)} />
        <Path d={minaret(250, base, 4, 54)} />
      </G>
      <G opacity={0.6 * opacity} fill={color}>
        <Path d={mosque(200, base, 1.15)} />
        <Path d={minaret(18, base, 4, 44)} />
        <Path d={minaret(385, base, 4, 40)} />
      </G>
    </Svg>
  );
});

/** A single mosque silhouette (for cards). */
export const MosqueSilhouette = memo(function MosqueSilhouette({ color, size, opacity = 1 }: { color: string; size: number; opacity?: number }) {
  return (
    <Svg width={size} height={size * 0.8} viewBox="100 30 200 100" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d={mosque(200, 128, 1.3)} fill={color} opacity={opacity} />
    </Svg>
  );
});

export const Crescent = memo(function Crescent({ color, size }: { color: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d="M15.5 2.5a9.5 9.5 0 1 0 6 16.9A8 8 0 0 1 15.5 2.5Z" fill={color} />
    </Svg>
  );
});

/** Kaaba in three-quarter view: black cube, gold kiswah band, door. */
export const Kaaba = memo(function Kaaba({ size, gold }: { size: number; gold: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {/* top */}
      <Path d="M50 14 L86 26 L50 38 L14 26 Z" fill="#2B2B2B" />
      {/* left face */}
      <Path d="M14 26 L50 38 L50 90 L14 76 Z" fill="#141414" />
      {/* right face */}
      <Path d="M50 38 L86 26 L86 76 L50 90 Z" fill="#202020" />
      {/* gold band */}
      <Path d="M14 36 L50 48 L50 54 L14 42 Z" fill={gold} />
      <Path d="M50 48 L86 36 L86 42 L50 54 Z" fill={gold} />
      {/* door */}
      <Path d="M62 81 L71 77.8 L71 58.8 L62 62 Z" fill={gold} opacity={0.9} />
    </Svg>
  );
});
