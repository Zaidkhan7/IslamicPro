import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { useI18n } from '@/i18n';
import { countdownA11y, formatCountdown, formatTime } from '@/lib/format';
import { radius, spacing, useTheme } from '@/theme';
import { MosqueSilhouette, Text } from '@/ui';

import type { ActivePrayer, PrayerWindow } from '../engine';

interface Props {
  window: PrayerWindow;
  active: ActivePrayer | null;
  now: Date;
}

/** Dark hero card: next prayer with live countdown, plus the current prayer and its time left. */
export function NextPrayerCard({ window, active, now }: Props) {
  const { colors } = useTheme();
  const { t, locale } = useI18n();
  const remaining = window.next.time.getTime() - now.getTime();
  const isFriday = window.next.time.getDay() === 5 && window.next.name === 'dhuhr';
  const nextName = isFriday ? t('prayers.jumuah') : t(`prayers.${window.next.name}`);

  const left = active ? active.end.getTime() - now.getTime() : 0;
  const elapsed = active ? (now.getTime() - active.start.getTime()) / (active.end.getTime() - active.start.getTime()) : 0;
  const progress = useSharedValue(elapsed);
  useEffect(() => {
    progress.set(withTiming(Math.min(1, Math.max(0, elapsed)), { duration: 600 }));
  }, [elapsed, progress]);
  const barStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  return (
    <View style={[styles.card, { backgroundColor: colors.heroTo }]}>
      <View style={styles.silhouette} pointerEvents="none">
        <MosqueSilhouette color="#FFFFFF" size={150} opacity={0.12} />
      </View>

      <View style={styles.top} accessible accessibilityLabel={`${t('home.nextPrayer')}: ${nextName}, ${formatTime(window.next.time, locale)}. ${t('home.startsIn')} ${countdownA11y(remaining)}`}>
        <Text variant="caption" style={{ color: colors.heroMuted, fontWeight: '600' }}>
          {t('home.nextPrayer')}
        </Text>
        <View style={styles.nameRow}>
          <Text variant="title" style={{ color: colors.heroText, fontSize: 28, lineHeight: 34 }}>
            {nextName}
          </Text>
          <Text variant="bodyStrong" tabular style={{ color: colors.heroMuted }}>
            {formatTime(window.next.time, locale)}
          </Text>
        </View>
        <Text tabular style={{ color: colors.heroText, fontSize: 40, lineHeight: 48, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
          {formatCountdown(remaining)}
        </Text>
      </View>

      {active ? (
        <View
          style={[styles.current, { borderTopColor: 'rgba(255,255,255,0.16)' }]}
          accessible
          accessibilityLabel={`${t('home.currentPrayer')}: ${t(`prayers.${active.name}`)}. ${t('home.timeLeft')} ${countdownA11y(left)}`}>
          <View style={styles.currentRow}>
            <View style={{ flex: 1 }}>
              <Text variant="caption" style={{ color: colors.heroMuted }}>
                {t('home.currentPrayer')}
              </Text>
              <Text variant="bodyStrong" style={{ color: colors.heroText }}>
                {t(`prayers.${active.name}`)}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text variant="caption" style={{ color: colors.heroMuted }}>
                {t('home.timeLeft')}
              </Text>
              <Text variant="bodyStrong" tabular style={{ color: colors.accentMuted }}>
                {formatCountdown(left)}
              </Text>
            </View>
          </View>
          <View style={styles.track}>
            <Animated.View style={[styles.bar, { backgroundColor: colors.accentMuted }, barStyle]} />
          </View>
          <Text variant="caption" style={{ color: colors.heroMuted }}>
            {t('home.endsAt', { time: formatTime(active.end, locale) })}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, overflow: 'hidden', padding: spacing.xl, gap: spacing.md },
  silhouette: { position: 'absolute', right: -6, bottom: -6 },
  top: { gap: 2 },
  nameRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.md },
  current: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing.md, gap: spacing.sm },
  currentRow: { flexDirection: 'row', alignItems: 'center' },
  track: { height: 4, borderRadius: radius.pill, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.18)' },
  bar: { height: '100%', borderRadius: radius.pill },
});
