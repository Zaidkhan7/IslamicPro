import { createContext, useContext, type ComponentType, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { type CSSAnimationKeyframes } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import type { SceneId } from '@/content/hajj/guides';

/**
 * Small looping demonstrations of the rites. Figures are faceless by design.
 *
 * Each scene is a stack of full-stage layers that share one coordinate system,
 * so a moving part is simply an animated layer. Everything runs as Reanimated
 * CSS animations on the UI thread.
 */
export const STAGE = { width: 280, height: 160 };

const C = {
  skin: '#B5825A',
  hair: '#33261D',
  cloth: '#FFFFFF',
  fold: '#CFCBC0',
  stone: '#1E1E1E',
  gold: '#D9B263',
  green: '#2F7D58',
  sand: '#D8C49A',
  sandDark: '#BFA878',
  pebble: '#7C6F5E',
  steel: '#8A94A0',
};

export type Motion = 'play' | 'pause' | 'still';
export const MotionContext = createContext<Motion>('play');

interface LayerProps {
  children: ReactNode;
  frames?: CSSAnimationKeyframes;
  /** Loop length in milliseconds. */
  ms?: number;
  ease?: 'linear' | 'ease-in-out';
  /** Pivot for rotation, in stage coordinates. */
  origin?: [number, number];
  /** Opacity when motion is reduced. */
  still?: number;
}

export function Layer({ children, frames, ms = 4000, ease = 'ease-in-out', origin, still = 1 }: LayerProps) {
  const motion = useContext(MotionContext);
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        origin ? { transformOrigin: [origin[0], origin[1], 0] } : null,
        motion === 'still' || !frames
          ? { opacity: still }
          : {
              animationName: frames,
              animationDuration: ms,
              animationIterationCount: 'infinite',
              animationTimingFunction: ease,
              animationPlayState: motion === 'pause' ? 'paused' : 'running',
            },
      ]}>
      <Svg width={STAGE.width} height={STAGE.height} viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}>
        {children}
      </Svg>
    </Animated.View>
  );
}

const pct = (fraction: number) => `${Math.round(fraction * 10000) / 100}%` as `${number}%`;

/** Visible only between two points of the loop, with a quick fade at each end. */
function during(from: number, to: number): CSSAnimationKeyframes {
  const f = 0.015;
  const frames: CSSAnimationKeyframes = {};
  frames['0%'] = { opacity: from === 0 ? 1 : 0 };
  if (from > 0) {
    frames[pct(from - f)] = { opacity: 0 };
    frames[pct(from + f)] = { opacity: 1 };
  }
  if (to < 1) {
    frames[pct(to - f)] = { opacity: 1 };
    frames[pct(to + f)] = { opacity: 0 };
  }
  frames['100%'] = { opacity: to === 1 ? 1 : 0 };
  return frames;
}

/** Rises at the start, holds, and returns: for an arm. Angles are in degrees. */
const swing = (rest: number, raised: number): CSSAnimationKeyframes => ({
  '0%': { transform: [{ rotate: `${rest}deg` }] },
  '25%': { transform: [{ rotate: `${raised}deg` }] },
  '75%': { transform: [{ rotate: `${raised}deg` }] },
  '100%': { transform: [{ rotate: `${rest}deg` }] },
});

/* ---------- Shared drawings ---------- */

const Ground = ({ y = 140, color = C.sand }: { y?: number; color?: string }) => <Rect x={0} y={y} width={280} height={160 - y} fill={color} />;

const Head = ({ x, y }: { x: number; y: number }) => (
  <G>
    <Circle cx={x} cy={y} r={9} fill={C.skin} />
    <Path d={`M${x + 6} ${y - 7} A9 9 0 1 0 ${x - 5} ${y + 7.5} C${x - 5} ${y} ${x} ${y - 4} ${x + 6} ${y - 7} Z`} fill={C.hair} />
  </G>
);

const LowerCloth = ({ x, base }: { x: number; base: number }) => (
  <Path d={`M${x - 12} ${base - 42} H${x + 12} L${x + 15} ${base - 7} H${x - 15} Z`} fill={C.cloth} stroke={C.fold} strokeWidth={1.2} />
);

const UpperCloth = ({ x, base }: { x: number; base: number }) => (
  <G>
    <Path
      d={`M${x - 9} ${base - 71} Q${x} ${base - 75} ${x + 8} ${base - 71} Q${x + 13} ${base - 66} ${x + 13} ${base - 38} H${x - 14} Q${x - 14} ${base - 66} ${x - 9} ${base - 71} Z`}
      fill={C.cloth}
      stroke={C.fold}
      strokeWidth={1.2}
    />
    <Path d={`M${x + 7} ${base - 70} Q${x + 2} ${base - 52} ${x - 12} ${base - 44}`} fill="none" stroke={C.fold} strokeWidth={1.2} />
  </G>
);

const Feet = ({ x, base }: { x: number; base: number }) => (
  <G fill={C.skin}>
    <Ellipse cx={x - 5} cy={base - 3} rx={7} ry={3.4} />
    <Ellipse cx={x + 8} cy={base - 3} rx={7} ry={3.4} />
  </G>
);

/** A pilgrim seen from the side, facing right. */
const Pilgrim = ({ x, base = 142 }: { x: number; base?: number }) => (
  <G>
    <Feet x={x} base={base} />
    <LowerCloth x={x} base={base} />
    <Rect x={x - 3} y={base - 78} width={6} height={9} fill={C.skin} />
    <UpperCloth x={x} base={base} />
    <Head x={x} y={base - 84} />
  </G>
);

/** Arm hanging from the shoulder at (x, y); rotate its layer about that point to raise it. */
const Arm = ({ x, y, length = 28, bare }: { x: number; y: number; length?: number; bare?: boolean }) => (
  <G>
    <Line x1={x} y1={y} x2={x} y2={y + length} stroke={C.skin} strokeWidth={6.5} strokeLinecap="round" />
    {bare ? null : (
      <>
        <Line x1={x} y1={y} x2={x} y2={y + 9} stroke={C.fold} strokeWidth={9.5} strokeLinecap="round" />
        <Line x1={x} y1={y} x2={x} y2={y + 9} stroke={C.cloth} strokeWidth={7.5} strokeLinecap="round" />
      </>
    )}
  </G>
);

/** Arcs spreading from the mouth: something is being recited aloud. */
function Recite({ x, y, ms = 2400 }: { x: number; y: number; ms?: number }) {
  return [0, 1, 2].map((i) => (
    <Layer key={i} ms={ms} frames={{ '0%': { opacity: 0 }, [pct(0.12 + i * 0.18)]: { opacity: 0 }, [pct(0.28 + i * 0.18)]: { opacity: 1 }, '85%': { opacity: 1 }, '100%': { opacity: 0 } }}>
      <Path d={`M${x + i * 7} ${y - 5 - i * 4} Q${x + 5 + i * 8} ${y} ${x + i * 7} ${y + 5 + i * 4}`} fill="none" stroke={C.gold} strokeWidth={2.6} strokeLinecap="round" />
    </Layer>
  ));
}

const KaabaWall = ({ x }: { x: number }) => (
  <G>
    <Rect x={x} y={14} width={280 - x} height={128} fill={C.stone} />
    <Rect x={x} y={38} width={280 - x} height={11} fill={C.gold} />
  </G>
);

/* ---------- Scenes ---------- */

const Ihram = () => (
  <>
    <Layer>
      <Ground />
      <Feet x={140} base={142} />
      <Rect x={131} y={96} width={7} height={42} rx={3} fill={C.skin} />
      <Rect x={142} y={96} width={7} height={42} rx={3} fill={C.skin} />
      <Path d="M131 73 Q140 68 148 73 L150 106 H129 Z" fill={C.skin} />
      <Rect x={137} y={62} width={6} height={9} fill={C.skin} />
      {/* shorts keep the figure modest before the cloth arrives */}
      <Path d="M128 98 H152 L153 120 H127 Z" fill={C.fold} />
      <Head x={140} y={58} />
    </Layer>
    <Layer
      ms={6000}
      frames={{
        '0%': { opacity: 0, transform: [{ translateX: -70 }] },
        '10%': { opacity: 1, transform: [{ translateX: -70 }] },
        '30%': { opacity: 1, transform: [{ translateX: 0 }] },
        '94%': { opacity: 1, transform: [{ translateX: 0 }] },
        '100%': { opacity: 0, transform: [{ translateX: 0 }] },
      }}>
      <LowerCloth x={140} base={142} />
    </Layer>
    <Layer
      ms={6000}
      frames={{
        '0%': { opacity: 0, transform: [{ translateX: 70 }] },
        '38%': { opacity: 0, transform: [{ translateX: 70 }] },
        '46%': { opacity: 1, transform: [{ translateX: 70 }] },
        '64%': { opacity: 1, transform: [{ translateX: 0 }] },
        '94%': { opacity: 1, transform: [{ translateX: 0 }] },
        '100%': { opacity: 0, transform: [{ translateX: 0 }] },
      }}>
      <UpperCloth x={140} base={142} />
    </Layer>
  </>
);

const Talbiyah = () => (
  <>
    <Layer>
      <Ground />
      <Path d="M0 140 L60 104 L112 140 Z M190 140 L236 112 L280 140 Z" fill={C.sandDark} opacity={0.6} />
    </Layer>
    <Layer ms={900} frames={{ '0%': { transform: [{ translateY: 0 }] }, '50%': { transform: [{ translateY: -2.5 }] }, '100%': { transform: [{ translateY: 0 }] } }}>
      <Pilgrim x={128} />
      <Arm x={126} y={78} />
    </Layer>
    <Recite x={146} y={62} />
  </>
);

const Foot = ({ x, y, right }: { x: number; y: number; right?: boolean }) => {
  const s = right ? 1 : -1;
  return (
    <G fill={C.skin}>
      <Path d={`M${x} ${y} C${x - 10 * s} ${y - 2} ${x - 9 * s} ${y - 22} ${x - 10 * s} ${y - 36} C${x - 10 * s} ${y - 46} ${x + 11 * s} ${y - 44} ${x + 11 * s} ${y - 32} C${x + 11 * s} ${y - 20} ${x + 8 * s} ${y - 1} ${x} ${y} Z`} />
      <Circle cx={x - 6 * s} cy={y - 48} r={4.6} />
      <Circle cx={x + 1 * s} cy={y - 48} r={3.2} />
      <Circle cx={x + 6 * s} cy={y - 46} r={2.8} />
      <Circle cx={x + 10 * s} cy={y - 42} r={2.5} />
    </G>
  );
};

const stepIn = (start: number, end: number): CSSAnimationKeyframes => ({
  '0%': { transform: [{ translateY: 0 }] },
  [pct(start)]: { transform: [{ translateY: 0 }] },
  [pct(end)]: { transform: [{ translateY: -72 }] },
  '100%': { transform: [{ translateY: -72 }] },
});

const Enter = () => (
  <>
    <Layer>
      <Rect width={280} height={84} fill="#E9E4D6" />
      <Path d="M0 42 H280 M70 0 V84 M140 0 V84 M210 0 V84" stroke={C.fold} strokeWidth={1} />
      <Rect y={84} width={280} height={8} fill={C.gold} />
      <Rect y={92} width={280} height={68} fill={C.sand} />
    </Layer>
    <Layer ms={4500} frames={stepIn(0.42, 0.62)}>
      <Foot x={120} y={154} />
    </Layer>
    <Layer ms={4500} frames={stepIn(0.12, 0.32)}>
      <Foot x={160} y={154} right />
      <Circle cx={184} cy={132} r={9} fill={C.green} />
      <SvgText x={184} y={136.5} fontSize={12} fontWeight="700" fill="#FFFFFF" textAnchor="middle">
        1
      </SvgText>
    </Layer>
  </>
);

const Istilam = () => (
  <>
    <Layer>
      <Ground color="#E9E4D6" />
      <KaabaWall x={206} />
      <Ellipse cx={208} cy={80} rx={7} ry={11} fill={C.steel} />
      <Ellipse cx={207} cy={80} rx={3.6} ry={7} fill="#3A1F1A" />
      <Pilgrim x={104} />
      {/* the cloth passes under the right arm, leaving the right shoulder bare */}
      <Path d="M95 72 Q104 66 112 72 Q116 78 115 88 Q104 84 92 92 Q90 78 95 72 Z" fill={C.skin} />
      <Path d="M112 71 Q117 80 115 89 Q104 85 91 93" fill="none" stroke={C.fold} strokeWidth={1.2} />
    </Layer>
    <Layer ms={4000} origin={[106, 77]} frames={swing(0, -95)}>
      <Arm x={106} y={77} length={32} bare />
    </Layer>
    <Recite x={122} y={58} ms={4000} />
  </>
);

/** Share of the loop spent moving; the rest holds the finished state. */
const ACTIVE = 0.93;
const TAWAF_MS = 30000;
const CX = 104;
const CY = 80;

const FromAbove = ({ angle, r, color }: { angle: number; r: number; color: string }) => {
  const x = CX + r * Math.cos(angle);
  const y = CY - r * Math.sin(angle);
  return (
    <G transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((-angle * 180) / Math.PI).toFixed(1)})`}>
      <Ellipse rx={8} ry={5} fill={color} stroke={C.fold} strokeWidth={1} />
      <Circle r={3.8} fill={C.hair} />
    </G>
  );
};

const CROWD = [1.1, 2.2, 3.4, 4.5].map((angle, i) => ({ angle, r: i % 2 ? 47 : 66 }));

const Tawaf = ({ ar }: SceneProps) => (
  <>
    <Layer>
      <Rect width={280} height={160} fill="#ECE8DC" />
      <Circle cx={CX} cy={CY} r={57} fill="none" stroke="#DCD6C5" strokeWidth={30} />
      {/* Yemeni corner to the Black Stone */}
      <Path d={`M${CX} ${CY + 57} A57 57 0 0 0 ${CX + 57} ${CY}`} fill="none" stroke={C.gold} strokeWidth={30} opacity={0.55} />
      {/* line of the Black Stone, where each round starts */}
      <Line x1={CX + 28} y1={CY} x2={CX + 80} y2={CY} stroke={C.green} strokeWidth={3} strokeDasharray="6 4" />
      {/* Hijr Ismail, outside which tawaf is made */}
      <Path d={`M${CX - 33} ${CY - 5} A22 22 0 0 1 ${CX - 5} ${CY - 33}`} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
      <Path d={`M${CX} ${CY - 27} L${CX + 27} ${CY} L${CX} ${CY + 27} L${CX - 27} ${CY} Z`} fill={C.stone} />
      <Path d={`M${CX} ${CY - 19} L${CX + 19} ${CY} L${CX} ${CY + 19} L${CX - 19} ${CY} Z`} fill="none" stroke={C.gold} strokeWidth={1.5} />
      <Circle cx={CX + 26} cy={CY} r={4.5} fill={C.steel} stroke="#FFFFFF" strokeWidth={1} />
      <SvgText x={192} y={76} fontSize={11} fontWeight="700" fill="#24523B">
        {ar ? 'الحجر الأسود' : 'Black Stone'}
      </SvgText>
      <SvgText x={192} y={90} fontSize={10} fill="#4A4A42">
        {ar ? 'بداية كل شوط' : 'each round starts'}
      </SvgText>
      <SvgText x={150} y={152} fontSize={10} fill="#6E5320">
        {ar ? 'ربنا آتنا…' : 'Rabbana atina…'}
      </SvgText>
    </Layer>
    <Layer
      ms={TAWAF_MS}
      ease="linear"
      origin={[CX, CY]}
      frames={{ '0%': { transform: [{ rotate: '0deg' }] }, [pct(ACTIVE)]: { transform: [{ rotate: '-2520deg' }] }, '100%': { transform: [{ rotate: '-2520deg' }] } }}>
      {CROWD.map((p) => (
        <FromAbove key={p.angle} {...p} color="#F7F5EF" />
      ))}
      <FromAbove angle={0} r={56} color={C.green} />
    </Layer>
  </>
);

const Bowing = () => (
  <G>
    <Feet x={112} base={142} />
    <LowerCloth x={112} base={142} />
    <Path d="M100 102 Q98 88 110 86 L148 84 Q154 92 148 101 L124 104 Z" fill={C.cloth} stroke={C.fold} strokeWidth={1.2} />
    <Line x1={144} y1={97} x2={126} y2={118} stroke={C.skin} strokeWidth={6} strokeLinecap="round" />
    <G transform="rotate(90 160 91)">
      <Head x={160} y={91} />
    </G>
  </G>
);

const Prostrating = () => (
  <G>
    <Ellipse cx={92} cy={137} rx={4} ry={6} fill={C.skin} />
    <Path d="M94 141 Q88 116 104 108 Q118 104 152 130 L150 139 Q134 134 126 141 Z" fill={C.cloth} stroke={C.fold} strokeWidth={1.2} />
    <Line x1={148} y1={133} x2={170} y2={139} stroke={C.skin} strokeWidth={6} strokeLinecap="round" />
    <G transform="rotate(130 160 131)">
      <Head x={160} y={131} />
    </G>
  </G>
);

const Sitting = () => (
  <G>
    <Ellipse cx={90} cy={138} rx={7} ry={4} fill={C.skin} />
    <Path d="M92 141 Q90 122 104 122 L136 124 Q146 128 144 141 Z" fill={C.cloth} stroke={C.fold} strokeWidth={1.2} />
    <G transform="translate(0 35)">
      <Rect x={105} y={64} width={6} height={9} fill={C.skin} />
      <UpperCloth x={108} base={142} />
      <Head x={108} y={58} />
    </G>
    <Line x1={114} y1={114} x2={134} y2={125} stroke={C.skin} strokeWidth={6} strokeLinecap="round" />
  </G>
);

const Prayer = () => {
  const ms = 12000;
  return (
    <>
      <Layer>
        <Ground color="#E9E4D6" />
        <Path d="M78 142 H190 L198 150 H70 Z" fill={C.green} />
        <KaabaWall x={236} />
      </Layer>
      <Layer ms={ms} frames={during(0, 0.24)}>
        <Pilgrim x={112} />
        <Path d="M108 82 L122 88 L112 90" fill="none" stroke={C.skin} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      </Layer>
      <Layer ms={ms} frames={during(0.24, 0.4)} still={0}>
        <Bowing />
      </Layer>
      <Layer ms={ms} frames={during(0.4, 0.5)} still={0}>
        <Pilgrim x={112} />
        <Arm x={114} y={78} />
      </Layer>
      <Layer ms={ms} frames={during(0.5, 0.66)} still={0}>
        <Prostrating />
      </Layer>
      <Layer ms={ms} frames={during(0.66, 0.82)} still={0}>
        <Sitting />
      </Layer>
      <Layer ms={ms} frames={during(0.82, 1)} still={0}>
        <Prostrating />
      </Layer>
    </>
  );
};

const Zamzam = () => (
  <>
    <Layer>
      <Ground color="#E9E4D6" />
      <Rect x={178} y={74} width={48} height={66} rx={8} fill="#CDB98C" />
      <Rect x={178} y={84} width={48} height={8} fill={C.green} />
      <Path d="M202 100 C194 110 194 118 202 118 C210 118 210 110 202 100 Z" fill="#4E9CC4" />
      <Rect x={168} y={122} width={10} height={5} rx={2} fill={C.steel} />
      <Pilgrim x={118} />
    </Layer>
    <Layer ms={4500} origin={[122, 78]} frames={swing(-60, -142)}>
      <Arm x={122} y={78} length={21} />
      <G transform="rotate(60 122 100)">
        <Path d="M113 95 H129 L127 111 H115 Z" fill="#DCEFF7" stroke="#4E9CC4" strokeWidth={1.4} />
        <Path d="M114.5 100 H127.8 L126.4 109.5 H115.8 Z" fill="#4E9CC4" opacity={0.7} />
      </G>
    </Layer>
  </>
);

const SAI_MS = 34000;
const SAFA_X = 52;
const MARWAH_X = 228;

/**
 * Seven one-way laps, quicker between the green lights, ending at Marwah.
 * Drawn by two figures, one facing each way, that take turns being visible.
 */
function laps(returning: boolean): CSSAnimationKeyframes {
  const frames: CSSAnimationKeyframes = {};
  const mid = (MARWAH_X - SAFA_X) / 2;
  for (let lap = 0; lap < 7; lap++) {
    const opacity = (lap % 2 === 1) === returning ? 1 : 0;
    const at = (x: number, y: number) => ({ opacity, transform: [{ translateX: x }, { translateY: y }] });
    const t = (f: number) => pct(((lap + f) / 7) * ACTIVE);
    const x = (v: number) => (lap % 2 ? MARWAH_X - SAFA_X - v : v);
    frames[t(0)] = at(x(0), -20);
    frames[t(0.1)] = at(x(0), -20);
    frames[t(0.22)] = at(x(26), 0);
    frames[t(0.46)] = at(x(mid - 24), 0);
    frames[t(0.56)] = at(x(mid + 24), 0);
    frames[t(0.8)] = at(x(2 * mid - 26), 0);
    frames[t(0.95)] = at(x(2 * mid), -20);
  }
  const end = { opacity: returning ? 0 : 1, transform: [{ translateX: 2 * mid }, { translateY: -20 }] };
  frames[pct(ACTIVE)] = end;
  frames['100%'] = end;
  return frames;
}
const TO_MARWAH = laps(false);
const TO_SAFA = laps(true);

const Sai = ({ ar }: SceneProps) => (
  <>
    <Layer>
      <Rect y={140} width={280} height={20} fill="#DCD6C5" />
      <Rect x={116} y={34} width={48} height={106} fill={C.green} opacity={0.18} />
      <Rect x={113} y={34} width={5} height={106} rx={2} fill={C.green} />
      <Rect x={162} y={34} width={5} height={106} rx={2} fill={C.green} />
      <Path d="M0 140 V126 Q20 112 42 120 Q62 116 84 140 Z M280 140 V126 Q260 112 238 120 Q218 116 196 140 Z" fill={C.sandDark} />
      <SvgText x={SAFA_X - 8} y={155} fontSize={12} fontWeight="700" fill="#4A3B1C" textAnchor="middle">
        {ar ? 'الصفا' : 'Safa'}
      </SvgText>
      <SvgText x={MARWAH_X + 8} y={155} fontSize={12} fontWeight="700" fill="#4A3B1C" textAnchor="middle">
        {ar ? 'المروة' : 'Marwah'}
      </SvgText>
    </Layer>
    <Layer ms={SAI_MS} ease="linear" frames={TO_MARWAH}>
      <G transform={`translate(${SAFA_X} 140) scale(0.72)`}>
        <Pilgrim x={0} base={0} />
      </G>
    </Layer>
    <Layer ms={SAI_MS} ease="linear" frames={TO_SAFA} still={0}>
      <G transform={`translate(${SAFA_X} 140) scale(-0.72 0.72)`}>
        <Pilgrim x={0} base={0} />
      </G>
    </Layer>
  </>
);

const Hair = ({ ar }: SceneProps) => (
  <>
    <Layer>
      <Line x1={140} y1={18} x2={140} y2={128} stroke={C.fold} strokeWidth={1.5} />
      {/* head seen from behind */}
      <Rect x={58} y={92} width={24} height={22} fill={C.skin} />
      <Path d="M30 134 Q34 108 70 108 Q106 108 110 134 Z" fill={C.cloth} stroke={C.fold} strokeWidth={1.2} />
      <Circle cx={43} cy={74} r={6} fill={C.skin} />
      <Circle cx={97} cy={74} r={6} fill={C.skin} />
      <Ellipse cx={70} cy={70} rx={27} ry={32} fill={C.skin} />
      {/* a lock of hair held together */}
      <Path d="M196 20 C190 50 192 74 197 98 H219 C224 74 226 50 220 20 Z" fill={C.hair} />
      <Path d="M203 24 C200 54 202 76 204 97 M213 24 C216 54 214 76 212 97" fill="none" stroke="#5B4536" strokeWidth={1.5} />
      <Rect x={193} y={58} width={30} height={7} rx={3} fill={C.green} />
      <SvgText x={70} y={152} fontSize={12} fontWeight="700" fill="#4A4A42" textAnchor="middle">
        {ar ? 'الرجال' : 'Men'}
      </SvgText>
      <SvgText x={208} y={152} fontSize={12} fontWeight="700" fill="#4A4A42" textAnchor="middle">
        {ar ? 'النساء' : 'Women'}
      </SvgText>
    </Layer>
    <Layer ms={5000} still={0} frames={{ '0%': { opacity: 1 }, '20%': { opacity: 1 }, '65%': { opacity: 0 }, '94%': { opacity: 0 }, '100%': { opacity: 1 } }}>
      <Path d="M43 76 C40 30 100 30 97 76 C94 92 46 92 43 76 Z" fill={C.hair} />
    </Layer>
    <Layer
      ms={5000}
      still={0}
      frames={{
        '0%': { opacity: 1, transform: [{ translateX: 0 }] },
        '20%': { opacity: 1, transform: [{ translateX: 0 }] },
        '35%': { opacity: 1, transform: [{ translateX: 46 }] },
        '50%': { opacity: 1, transform: [{ translateX: 6 }] },
        '65%': { opacity: 1, transform: [{ translateX: 46 }] },
        '75%': { opacity: 0, transform: [{ translateX: 46 }] },
        '100%': { opacity: 0, transform: [{ translateX: 0 }] },
      }}>
      <Rect x={40} y={42} width={14} height={9} rx={2} fill={C.steel} />
      <Rect x={43.5} y={20} width={7} height={23} rx={3} fill={C.green} />
    </Layer>
    {/* the trimmed end falls away */}
    <Layer
      ms={5000}
      still={0}
      frames={{
        '0%': { opacity: 1, transform: [{ translateY: 0 }] },
        '45%': { opacity: 1, transform: [{ translateY: 0 }] },
        '65%': { opacity: 0, transform: [{ translateY: 22 }] },
        '94%': { opacity: 0, transform: [{ translateY: 0 }] },
        '100%': { opacity: 1, transform: [{ translateY: 0 }] },
      }}>
      <Path d="M197 99 H219 L217 108 Q208 113 199 108 Z" fill={C.hair} />
    </Layer>
    {[1, -1].map((side) => (
      <Layer
        key={side}
        ms={5000}
        origin={[234, 99]}
        frames={{
          '0%': { transform: [{ rotate: `${18 * side}deg` }] },
          '35%': { transform: [{ rotate: `${18 * side}deg` }] },
          '45%': { transform: [{ rotate: '0deg' }] },
          '58%': { transform: [{ rotate: `${18 * side}deg` }] },
          '100%': { transform: [{ rotate: `${18 * side}deg` }] },
        }}>
        <Path d={`M234 ${99 - 2.2 * side} L198 99 L234 ${99 + 2.2 * side} Z`} fill={C.steel} />
        <Line x1={234} y1={99} x2={246} y2={99 - 1 * side} stroke={C.steel} strokeWidth={3} />
        <Circle cx={253} cy={99 - 3 * side} r={6} fill="none" stroke={C.green} strokeWidth={3} />
      </Layer>
    ))}
  </>
);

const Arafah = () => (
  <>
    <Layer>
      <Rect width={280} height={160} fill="#CFE3EA" />
    </Layer>
    <Layer ms={9000} still={0.5} frames={{ '0%': { opacity: 0 }, '80%': { opacity: 1 }, '94%': { opacity: 1 }, '100%': { opacity: 0 } }}>
      <Rect width={280} height={160} fill="#F0B27A" />
    </Layer>
    <Layer
      ms={9000}
      ease="linear"
      frames={{
        '0%': { opacity: 0, transform: [{ translateY: 0 }] },
        '4%': { opacity: 1, transform: [{ translateY: 0 }] },
        '80%': { opacity: 1, transform: [{ translateY: 112 }] },
        '99%': { opacity: 0, transform: [{ translateY: 112 }] },
        '100%': { opacity: 0, transform: [{ translateY: 0 }] },
      }}>
      <Circle cx={226} cy={34} r={15} fill="#F6C244" />
    </Layer>
    <Layer>
      <Path d="M0 142 Q36 74 78 92 Q108 104 122 142 Z" fill={C.sandDark} />
      <Rect x={55} y={66} width={7} height={22} fill="#F4F1E8" />
      <Ground />
      <Pilgrim x={150} />
    </Layer>
    {[
      { x: 148, to: -124 },
      { x: 154, to: -116 },
    ].map(({ x, to }) => (
      <Layer key={x} ms={4500} origin={[x, 78]} frames={swing(to + 10, to)}>
        <Arm x={x} y={78} length={27} />
      </Layer>
    ))}
  </>
);

const PEBBLES_MS = 12000;
const PEBBLES = [
  [38, 132],
  [66, 140],
  [92, 130],
  [116, 141],
  [52, 148],
  [84, 149],
  [136, 133],
] as const;

const Pebbles = () => (
  <>
    <Layer>
      <Rect width={280} height={160} fill="#22324A" />
      <Circle cx={40} cy={28} r={1.6} fill="#FFFFFF" />
      <Circle cx={96} cy={18} r={1.3} fill="#FFFFFF" />
      <Circle cx={150} cy={34} r={1.6} fill="#FFFFFF" />
      <Circle cx={250} cy={22} r={1.4} fill="#FFFFFF" />
      <Path d="M0 120 L70 82 L130 120 Z M110 120 L190 74 L280 120 Z" fill="#31425C" />
      <Ground y={118} color={C.sandDark} />
      <Path d="M192 100 Q184 146 198 150 H238 Q252 146 244 100 Z" fill="#F4F1E8" stroke={C.fold} strokeWidth={1.4} />
      <Path d="M190 100 H246" stroke={C.green} strokeWidth={5} strokeLinecap="round" />
    </Layer>
    {PEBBLES.map(([x, y], i) => {
      const start = ((i + 0.15) / 7) * ACTIVE;
      const end = ((i + 0.85) / 7) * ACTIVE;
      const move = (f: number, lift: number) => ({ transform: [{ translateX: (218 - x) * f }, { translateY: (96 - y) * f - lift }] });
      return (
        <Layer
          key={x}
          ms={PEBBLES_MS}
          ease="linear"
          frames={{
            '0%': { opacity: 1, ...move(0, 0) },
            [pct(start)]: { opacity: 1, ...move(0, 0) },
            [pct(start + (end - start) * 0.5)]: { opacity: 1, ...move(0.5, 42) },
            [pct(end)]: { opacity: 1, ...move(1, 0) },
            [pct(end + 0.005)]: { opacity: 0, ...move(1, 0) },
            '100%': { opacity: 0, ...move(1, 0) },
          }}>
          <Path d={`M${x - 5} ${y + 1} Q${x - 4} ${y - 5} ${x + 1} ${y - 4} Q${x + 6} ${y - 2} ${x + 4} ${y + 3} Q${x - 1} ${y + 6} ${x - 5} ${y + 1} Z`} fill={C.pebble} stroke="#4F4639" strokeWidth={0.8} />
        </Layer>
      );
    })}
  </>
);

const RAMI_MS = 14000;
/** One throw; the loop of seven is counted below the stage. */
const THROW_MS = (RAMI_MS * ACTIVE) / 7;

/** Repeats a short movement seven times and then rests, in step with the counter. */
function sevenTimes(part: [number, Record<string, unknown>][]): CSSAnimationKeyframes {
  const frames: Record<string, Record<string, unknown>> = {};
  for (let i = 0; i < 7; i++) for (const [f, style] of part) frames[pct(((i + f) / 7) * ACTIVE)] = style;
  frames['100%'] = part[0][1];
  return frames as CSSAnimationKeyframes;
}

const ARM_THROW = sevenTimes([
  [0, { transform: [{ rotate: '-40deg' }] }],
  [0.3, { transform: [{ rotate: '-185deg' }] }],
  [0.45, { transform: [{ rotate: '-95deg' }] }],
  [0.97, { transform: [{ rotate: '-40deg' }] }],
]);
const toss = (opacity: number, x: number, y: number) => ({ opacity, transform: [{ translateX: x }, { translateY: y }] });
const PEBBLE_FLIGHT = sevenTimes([
  [0, toss(0, 0, 0)],
  [0.38, toss(0, 0, 0)],
  [0.4, toss(1, 0, 0)],
  [0.5, toss(1, 36, -13)],
  [0.6, toss(1, 72, -8)],
  [0.7, toss(1, 102, 12)],
  [0.82, toss(1, 94, 64)],
  [0.9, toss(0, 94, 64)],
]);

const Rami = () => (
  <>
    <Layer>
      <Ground />
      <Path d="M196 24 Q222 14 248 24 L244 142 H200 Z" fill="#CFC8B8" stroke="#A9A190" strokeWidth={1.5} />
      <Path d="M200 60 H245 M199 92 H246" stroke="#A9A190" strokeWidth={1} opacity={0.6} />
      <Path d="M170 126 H274 L264 146 H180 Z" fill="#B8AF9B" stroke="#998F79" strokeWidth={1.5} />
      <Pilgrim x={64} />
    </Layer>
    <Layer ms={RAMI_MS} origin={[66, 77]} frames={ARM_THROW}>
      <Arm x={66} y={77} length={30} />
    </Layer>
    <Layer ms={RAMI_MS} ease="linear" frames={PEBBLE_FLIGHT} still={0}>
      <Circle cx={92} cy={66} r={4} fill={C.pebble} />
    </Layer>
    <Recite x={82} y={56} ms={THROW_MS} />
  </>
);

const Sacrifice = () => (
  <>
    <Layer>
      <Ground color="#C9D3A6" />
      <Pilgrim x={76} />
      <Arm x={74} y={78} />
      <Path d="M176 118 V140 M188 120 V140 M214 120 V140 M226 118 V140" stroke="#5B5046" strokeWidth={5} strokeLinecap="round" />
      <Path
        d="M166 104 Q158 94 168 88 Q170 76 184 80 Q194 70 206 78 Q220 72 226 82 Q240 84 236 98 Q244 110 230 116 Q222 126 208 121 Q196 128 184 121 Q168 122 166 104 Z"
        fill="#F7F4EC"
        stroke={C.fold}
        strokeWidth={1.4}
      />
    </Layer>
    <Layer ms={3600} origin={[172, 96]} frames={{ '0%': { transform: [{ rotate: '0deg' }] }, '50%': { transform: [{ rotate: '-9deg' }] }, '100%': { transform: [{ rotate: '0deg' }] } }}>
      <Path d="M172 84 Q154 78 148 92 Q144 106 154 110 Q168 110 174 98 Z" fill="#5B5046" />
      <Path d="M168 82 Q182 74 176 90 Q170 96 166 88 Z" fill="none" stroke="#B99B62" strokeWidth={4} />
    </Layer>
    <Recite x={94} y={60} ms={3600} />
  </>
);

interface SceneProps {
  /** Arabic labels. */
  ar: boolean;
}

export interface SceneDefinition {
  Art: ComponentType<SceneProps>;
  /** Shows a 1–7 counter in step with a loop of this length. */
  countMs?: number;
}

export const SCENES: Record<SceneId, SceneDefinition> = {
  ihram: { Art: Ihram },
  talbiyah: { Art: Talbiyah },
  enter: { Art: Enter },
  istilam: { Art: Istilam },
  tawaf: { Art: Tawaf, countMs: TAWAF_MS },
  prayer: { Art: Prayer },
  zamzam: { Art: Zamzam },
  sai: { Art: Sai, countMs: SAI_MS },
  hair: { Art: Hair },
  arafah: { Art: Arafah },
  pebbles: { Art: Pebbles, countMs: PEBBLES_MS },
  rami: { Art: Rami, countMs: RAMI_MS },
  sacrifice: { Art: Sacrifice },
};

/** Lights up when the n-th of seven is complete, and stays lit until the loop restarts. */
export function countFrames(n: number): CSSAnimationKeyframes {
  const t = (n / 7) * ACTIVE;
  return { '0%': { opacity: 0 }, [pct(t - 0.01)]: { opacity: 0 }, [pct(t)]: { opacity: 1 }, '99%': { opacity: 1 }, '100%': { opacity: 0 } };
}
