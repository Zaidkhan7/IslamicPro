import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion, type CSSAnimationProperties } from 'react-native-reanimated';

import { palette } from '@/theme';
import { Crescent, MosqueSilhouette, MosqueWindows } from '@/ui';

const MOSQUE_WIDTH = 132;

/** Slow back-and-forth loop, run on the UI thread so the countdown never disturbs it. */
const loop = (duration: number, delay = 0) =>
  ({
    animationDuration: duration,
    animationDelay: delay,
    animationIterationCount: 'infinite',
    animationDirection: 'alternate',
    animationTimingFunction: 'ease-in-out',
  }) as const;

const GLOW: CSSAnimationProperties = { animationName: { from: { opacity: 0.45 }, to: { opacity: 1 } }, ...loop(2600) };
const DRIFT: CSSAnimationProperties = {
  animationName: { from: { transform: [{ translateY: -2 }] }, to: { transform: [{ translateY: 3 }] } },
  ...loop(3600),
};
const twinkle = (duration: number, delay: number): CSSAnimationProperties => ({
  animationName: { from: { opacity: 0.9 }, to: { opacity: 0.15 } },
  ...loop(duration, delay),
});

const STARS = [
  { left: 14, top: 34, size: 3, motion: twinkle(1800, 0) },
  { left: 42, top: 10, size: 2, motion: twinkle(2300, 500) },
  { left: 92, top: 18, size: 3, motion: twinkle(2000, 900) },
  { left: 168, top: 8, size: 2, motion: twinkle(1700, 300) },
  { left: 236, top: 46, size: 3, motion: twinkle(2200, 700) },
];

/** Decorative night scene: a mosque with glowing windows under a crescent and stars. */
export const MosqueScene = memo(function MosqueScene() {
  const reduced = useReducedMotion();
  return (
    <View style={styles.stage} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {STARS.map(({ left, top, size, motion }) => (
        <Animated.View key={left} style={[styles.star, { left, top, width: size, height: size }, reduced ? null : motion]} />
      ))}
      <Animated.View style={[styles.moon, reduced ? null : DRIFT]}>
        <Crescent color={palette.gold300} size={20} />
      </Animated.View>
      <View>
        <MosqueSilhouette color={palette.white} size={MOSQUE_WIDTH} opacity={0.32} />
        <Animated.View style={[StyleSheet.absoluteFill, reduced ? null : GLOW]}>
          <MosqueWindows color={palette.gold300} size={MOSQUE_WIDTH} />
        </Animated.View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  stage: { width: 256, height: 104, alignSelf: 'center', alignItems: 'center', justifyContent: 'flex-end' },
  star: { position: 'absolute', borderRadius: 2, backgroundColor: palette.white, opacity: 0.7 },
  moon: { position: 'absolute', left: 206, top: 10 },
});
