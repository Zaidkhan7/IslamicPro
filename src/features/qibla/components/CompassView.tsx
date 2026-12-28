import { useEffect, useRef } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import { useI18n } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { spacing, useTheme } from '@/theme';
import { Icon, Kaaba, Text } from '@/ui';

import { angleDelta } from '../math';

interface Props {
  bearing: number;
  heading: number | null;
}

const ALIGN_THRESHOLD = 3;

/**
 * Gold-ringed compass. The dial rotates with the phone so N points north;
 * the green arrow points from the Kaaba to the Qibla bearing. Hold the phone flat
 * and turn until the arrow points at the top notch.
 */
export function CompassView({ bearing, heading }: Props) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const size = Math.min(width - spacing.xl * 2, 320);
  const c = size / 2;
  const ring = c - 6;

  // Unwrapped rotation so 359° → 1° animates 2°, not 358°.
  const rotation = useSharedValue(0);
  const last = useRef<number | null>(null);
  useEffect(() => {
    if (heading == null) return;
    const target = -heading;
    if (last.current == null) last.current = target;
    else last.current += angleDelta(last.current, target);
    rotation.set(withSpring(last.current, { damping: 22, stiffness: 120, mass: 0.6 }));
  }, [heading, rotation]);
  const dialStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }));

  const delta = heading == null ? null : angleDelta(heading, bearing);
  const aligned = delta != null && Math.abs(delta) <= ALIGN_THRESHOLD;
  const wasAligned = useRef(false);
  useEffect(() => {
    if (aligned && !wasAligned.current) haptics.success();
    wasAligned.current = aligned;
  }, [aligned]);

  const rad = (deg: number) => (deg * Math.PI) / 180;
  const at = (deg: number, r: number) => ({ x: c + r * Math.sin(rad(deg)), y: c - r * Math.cos(rad(deg)) });
  const marker = (deg: number) => {
    const tip = at(deg, ring * 0.64);
    const notch = at(deg, ring * 0.46);
    const l = at(deg - 14, ring * 0.42);
    const r = at(deg + 14, ring * 0.42);
    return `M${tip.x} ${tip.y} L${r.x} ${r.y} L${notch.x} ${notch.y} L${l.x} ${l.y} Z`;
  };

  return (
    <View style={styles.wrap}>
      {/* Fixed notch: where the top of the phone points. */}
      <Svg width={20} height={12} accessibilityElementsHidden>
        <Path d="M10 12 L2 0 L18 0 Z" fill={aligned ? colors.primary : colors.accent} />
      </Svg>
      <View style={{ width: size, height: size }}>
        <Animated.View style={[StyleSheet.absoluteFill, dialStyle]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Svg width={size} height={size}>
            <Circle cx={c} cy={c} r={ring} fill={colors.surface} stroke={colors.accent} strokeWidth={5} />
            <Circle cx={c} cy={c} r={ring - 9} fill="none" stroke={colors.accent} strokeOpacity={0.35} strokeWidth={1} />
            <Circle cx={c} cy={c} r={ring * 0.52} fill={colors.primaryMuted} fillOpacity={0.7} />
            {Array.from({ length: 72 }, (_, i) => i * 5).map((deg) => {
              const major = deg % 90 === 0;
              const mid = deg % 30 === 0;
              const a = at(deg, ring - 12);
              const b = at(deg, ring - 12 - (major ? 10 : mid ? 7 : 4));
              return <Line key={deg} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={colors.textMuted} strokeOpacity={major ? 0.9 : 0.5} strokeWidth={major ? 2 : 1} />;
            })}
            {(['N', 'E', 'S', 'W'] as const).map((l, i) => {
              const p = at(i * 90, ring - 36);
              return (
                <SvgText key={l} x={p.x} y={p.y + 7} fill={colors.text} fontSize={20} fontWeight="700" textAnchor="middle">
                  {l}
                </SvgText>
              );
            })}
            <Path d={marker(bearing)} fill={colors.primary} />
          </Svg>
        </Animated.View>
        <View style={styles.center} pointerEvents="none">
          <Kaaba size={size * 0.3} gold={colors.accent} />
        </View>
      </View>

      <View style={styles.status} accessibilityLiveRegion="polite">
        {heading == null ? null : aligned ? (
          <View style={styles.row}>
            <Icon name="checkmark-circle" color="primary" />
            <Text variant="heading" color="primary">
              {t('qibla.aligned')}
            </Text>
          </View>
        ) : (
          <View style={styles.row}>
            <Icon name={delta! > 0 ? 'arrow-redo' : 'arrow-undo'} color="accent" />
            <Text variant="bodyStrong">
              {delta! > 0 ? t('qibla.turnRight') : t('qibla.turnLeft')} {Math.round(Math.abs(delta!))}°
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: spacing.xs },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  status: { minHeight: 32, marginTop: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
