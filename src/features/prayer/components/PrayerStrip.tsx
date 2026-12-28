import { StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';
import { formatTime } from '@/lib/format';
import { radius, spacing, useTheme } from '@/theme';
import { Text } from '@/ui';

import type { DaySchedule, PrayerName } from '../engine';

import { PrayerIcon, SUN_GOLD } from './PrayerIcon';

interface Props {
  schedule: DaySchedule;
  next: PrayerName | null;
  current: PrayerName | null;
}

/** Horizontal row of today's prayer times; the next prayer is highlighted. */
export function PrayerStrip({ schedule, next, current }: Props) {
  const { colors } = useTheme();
  const { t, locale } = useI18n();

  return (
    <View style={[styles.wrap, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {schedule.times.map(({ name, time }, i) => {
        const isNext = name === next;
        const isCurrent = name === current;
        const label = t(`prayers.${name}`);
        return (
          <View
            key={name}
            style={[
              styles.box,
              i > 0 && !isNext && schedule.times[i - 1].name !== next && { borderStartWidth: StyleSheet.hairlineWidth, borderStartColor: colors.border },
              isNext && { backgroundColor: colors.highlight, borderRadius: radius.md },
            ]}
            accessible
            accessibilityLabel={`${label}, ${formatTime(time, locale)}${isNext ? `, ${t('home.nextPrayer')}` : ''}${isCurrent ? `, ${t('home.now')}` : ''}`}>
            <PrayerIcon name={name} size={18} color={colors.primary} gold={SUN_GOLD} />
            <Text
              variant="caption"
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{ fontSize: 11, lineHeight: 14, fontWeight: isNext ? '700' : '500', color: isNext ? colors.primary : colors.text }}>
              {label}
            </Text>
            <Text
              tabular
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{ fontSize: 13, lineHeight: 17, fontWeight: '700', color: isNext ? colors.primary : colors.text }}>
              {formatTime(time, locale).replace(/\s?(AM|PM|am|pm|ص|م)$/, '')}
            </Text>
            <View style={[styles.dot, { backgroundColor: isCurrent ? colors.accent : 'transparent' }]} />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.xs,
  },
  box: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: spacing.sm,
    minHeight: 76,
  },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 1 },
});
