import { StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';
import { formatTime } from '@/lib/format';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { Text } from '@/ui';

import type { DaySchedule, PrayerName } from '../engine';

import { PrayerIcon } from './PrayerIcon';

interface Props {
  schedule: DaySchedule;
  next?: PrayerName | null;
  current?: PrayerName | null;
}

/** One rounded tile per prayer; next and current prayers are highlighted. */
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
              { backgroundColor: highlighted ? colors.highlight : colors.surface, borderColor: isNext ? colors.primary : colors.border },
            ]}>
            <View style={styles.icon}>
              <PrayerIcon name={name} size={24} color={colors.primary} gold={colors.accent} />
            </View>
            <Text variant="heading" style={{ flex: 1, fontWeight: highlighted ? '700' : '500' }} color={name === 'sunrise' ? 'textMuted' : 'text'}>
              {t(`prayers.${name}`)}
            </Text>
            {isCurrent || isNext ? (
              <View style={[styles.tag, { backgroundColor: isCurrent ? colors.accent : colors.primary }]}>
                <Text variant="label" style={{ color: colors.onPrimary, fontSize: 10 }}>
                  {isCurrent ? t('home.now') : t('home.nextPrayer')}
                </Text>
              </View>
            ) : null}
            <Text variant="heading" tabular style={{ fontWeight: '700' }} color={highlighted ? 'primary' : 'text'}>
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
