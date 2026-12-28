import { StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';
import { formatTime } from '@/lib/format';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { Text } from '@/ui';

import type { DaySchedule, PrayerName } from '../engine';

import { PrayerIcon, SUN_GOLD } from './PrayerIcon';

interface Props {
  schedule: DaySchedule;
  next?: PrayerName | null;
  current?: PrayerName | null;
}

/** One rounded tile per prayer: the next one in strong green, the current one lighter with a "Now" tag. */
export function PrayerRows({ schedule, next, current }: Props) {
  const { colors } = useTheme();
  const { t, locale } = useI18n();

  return (
    <View style={{ gap: spacing.sm }}>
      {schedule.times.map(({ name, time }) => {
        const isNext = name === next;
        const isCurrent = name === current;
        const highlighted = isNext || isCurrent;
        return (
          <View
            key={name}
            accessible
            accessibilityLabel={`${t(`prayers.${name}`)}, ${formatTime(time, locale)}${isCurrent ? `, ${t('home.now')}` : ''}${isNext ? `, ${t('home.nextPrayer')}` : ''}`}
            style={[
              styles.row,
              { backgroundColor: isNext ? colors.highlight : isCurrent ? colors.primaryMuted : colors.surface, borderColor: colors.border },
            ]}>
            <View style={styles.icon}>
              <PrayerIcon name={name} size={28} color={colors.primary} gold={SUN_GOLD} />
            </View>
            <Text variant="heading" style={{ flex: 1, fontWeight: highlighted ? '700' : '500' }}>
              {t(`prayers.${name}`)}
            </Text>
            {isCurrent ? (
              <View style={[styles.tag, { backgroundColor: colors.primary }]}>
                <Text variant="label" style={{ color: colors.onPrimary, fontSize: 10 }}>
                  {t('home.now')}
                </Text>
              </View>
            ) : null}
            <Text variant="heading" tabular style={{ fontWeight: highlighted ? '700' : '500' }}>
              {formatTime(time, locale)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: MIN_TOUCH + 12,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  icon: { width: 32, alignItems: 'center' },
  tag: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 2 },
});
