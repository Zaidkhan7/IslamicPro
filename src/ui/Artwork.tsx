import { memo } from 'react';
import Svg, { Circle, Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';

import { arch, minaret, mosque } from './shapes';

/** Larger decorative scenes and small custom icons. All are hidden from screen readers. */
const hidden = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

const LIT_WINDOWS = [310, 330, 350].map((x) => arch(x, 134, 7, 13)).join(' ');

/** Home header skyline: a lit mosque on the right, with distant ones fading behind it. */
export const SunsetSkyline = memo(function SunsetSkyline({ color, glow, height }: { color: string; glow: string; height: number }) {
  return (
    <Svg width="100%" height={height} viewBox="0 0 400 140" preserveAspectRatio="xMaxYMax slice" {...hidden}>
      <G fill={color} opacity={0.3}>
        <Path d={mosque(215, 140, 0.7)} />
        <Path d={mosque(60, 140, 0.55)} />
        <Path d={minaret(130, 140, 3, 42)} />
        <Path d={minaret(170, 140, 4, 60)} />
      </G>
      <Path d={mosque(330, 140, 1.25)} fill={color} opacity={0.92} />
      <Path d={LIT_WINDOWS} fill={glow} />
    </Svg>
  );
});

const ARCH = 'M16,190 V128 C16,88 92,92 134,56 C156,38 172,26 180,6 C188,26 204,38 226,56 C268,92 344,88 344,128 V190';

/** An open mushaf on its stand (rehal) inside a pointed arch. */
export const MushafArch = memo(function MushafArch({ height, gold, tint, page }: { height: number; gold: string; tint: string; page: string }) {
  return (
    <Svg width="100%" height={height} viewBox="0 0 360 190" preserveAspectRatio="xMidYMax meet" {...hidden}>
      <Defs>
        <LinearGradient id="mushafArch" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={tint} stopOpacity={0.25} />
          <Stop offset="1" stopColor={tint} stopOpacity={1} />
        </LinearGradient>
      </Defs>
      <Path d={`${ARCH} Z`} fill="url(#mushafArch)" />
      <Path d={ARCH} fill="none" stroke={gold} strokeOpacity={0.7} strokeWidth={1.5} />
      <G transform="translate(70 62)">
        {/* crossed boards of the stand */}
        <Path d="M44 54 L58 48 L170 118 L150 122 Z" fill="#8A5A2B" />
        <Path d="M176 54 L162 48 L50 118 L70 122 Z" fill="#A9713A" />
        {/* cover */}
        <Path d="M110 76 C92 58 60 52 26 58 L36 24 L184 24 L194 58 C160 52 128 58 110 76 Z" fill="#5B3A1C" />
        {/* pages */}
        <Path d="M110 70 C94 52 62 46 32 51 L42 18 C70 12 98 20 110 36 Z" fill={page} />
        <Path d="M110 70 C126 52 158 46 188 51 L178 18 C150 12 122 20 110 36 Z" fill={page} />
        <Path d="M110 36 V70" stroke={gold} strokeWidth={1.5} />
        {/* ruled lines suggesting text */}
        <Path
          d="M48 24 C68 20 88 25 102 35 M46 31 C67 27 87 32 102 42 M44 38 C66 34 86 39 102 49 M42 45 C65 41 85 46 102 56 M172 24 C152 20 132 25 118 35 M174 31 C153 27 133 32 118 42 M176 38 C154 34 134 39 118 49 M178 45 C155 41 135 46 118 56"
          fill="none"
          stroke={gold}
          strokeOpacity={0.75}
          strokeWidth={1.4}
        />
      </G>
    </Svg>
  );
});

const BEADS = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * 2 * Math.PI + Math.PI / 12;
  return { cx: 15 + 9.5 * Math.sin(a), cy: 12 - 9.5 * Math.cos(a) };
});

/** Prayer beads. */
export const TasbihIcon = memo(function TasbihIcon({ color, size }: { color: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 30 30" {...hidden}>
      {BEADS.map((b) => (
        <Circle key={`${b.cx}-${b.cy}`} cx={b.cx} cy={b.cy} r={2.1} fill={color} />
      ))}
      <Path d="M14.2 21 h1.6 l1.4 8 h-4.4 Z" fill={color} />
    </Svg>
  );
});

function star(r: number, inner: number): string {
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (Math.PI / 8) * i;
    const d = i % 2 === 0 ? r : inner;
    return `${(24 + d * Math.sin(a)).toFixed(2)},${(24 - d * Math.cos(a)).toFixed(2)}`;
  });
  return `M${pts.join('L')}Z`;
}

/** Gold eight-pointed star ornament. */
export const StarOrnament = memo(function StarOrnament({ color, size }: { color: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" {...hidden}>
      <Path d={star(22, 17)} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
      <Path d={star(15, 8)} fill="none" stroke={color} strokeWidth={1.6} strokeLinejoin="round" />
      <Circle cx={24} cy={24} r={4} fill="none" stroke={color} strokeWidth={1.6} />
    </Svg>
  );
});
