import { memo, useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Pattern, Rect, Stop } from 'react-native-svg';

/** Points of an 8-pointed star (two overlapping squares), centred in a tile. */
function starPath(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  // Where the edges of two squares rotated 45° cross: r·cos(45°)/cos(22.5°) ≈ 0.765r.
  const inner = (r * Math.cos(Math.PI / 4)) / Math.cos(Math.PI / 8);
  for (let i = 0; i < 16; i++) {
    const angle = (Math.PI / 8) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? r : inner;
    pts.push(`${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
}

interface Props {
  /** Stroke colour of the pattern lines. */
  color: string;
  opacity?: number;
  tile?: number;
  /** Optional background gradient. */
  from?: string;
  to?: string;
}

/**
 * Subtle repeating Islamic geometric pattern (8-pointed stars with connecting
 * lattice). Purely decorative: hidden from screen readers.
 */
export const GeometricPattern = memo(function GeometricPattern({ color, opacity = 0.12, tile = 56, from, to }: Props) {
  const uid = useId().replace(/:/g, '');
  const c = tile / 2;
  return (
    <Svg style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Defs>
        {from && to ? (
          <LinearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={from} />
            <Stop offset="1" stopColor={to} />
          </LinearGradient>
        ) : null}
        <Pattern id={`p${uid}`} width={tile} height={tile} patternUnits="userSpaceOnUse">
          <Path d={starPath(c, c, tile * 0.36)} stroke={color} strokeWidth={1} fill="none" strokeOpacity={opacity} />
          <Path
            d={`M0,${c} L${tile * 0.14},${c} M${tile * 0.86},${c} L${tile},${c} M${c},0 L${c},${tile * 0.14} M${c},${tile * 0.86} L${c},${tile}`}
            stroke={color}
            strokeWidth={1}
            strokeOpacity={opacity}
          />
        </Pattern>
      </Defs>
      {from && to ? <Rect width="100%" height="100%" fill={`url(#g${uid})`} /> : null}
      <Rect width="100%" height="100%" fill={`url(#p${uid})`} />
    </Svg>
  );
});
