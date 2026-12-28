import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { formatHijri } from '@/features/calendar/hijri';
import { useHijri } from '@/features/calendar/hooks';
import { LocationPrompt } from '@/features/location/components/LocationPrompt';
import { useLocationStore } from '@/features/location/store';
import { useNotificationSettings } from '@/features/notifications/store';
import { PrayerRows } from '@/features/prayer/components/PrayerRows';
import { useActivePrayer, useDaySchedule, usePrayerWindow } from '@/features/prayer/hooks';
import { METHODS } from '@/features/prayer/methods';
import { usePrayerSettings } from '@/features/prayer/store';
import { useNow } from '@/hooks/useNow';
import { useI18n } from '@/i18n';
import { formatDateShort, formatTime, formatWeekday, isSameDay } from '@/lib/format';
import { haptics } from '@/lib/haptics';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { Divider, Icon, ListRow, Screen, Section, Text } from '@/ui';

export default function PrayerScreen() {
  const { t, lang, locale } = useI18n();
  const { colors } = useTheme();
  const now = useNow(30_000);
  const [offset, setOffset] = useState(0);
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
  const schedule = useDaySchedule(date);
  const hijri = useHijri(date);
  const window = usePrayerWindow(now);
  const active = useActivePrayer(now);
  const location = useLocationStore((s) => s.location);
  const method = usePrayerSettings((s) => s.method);
  const madhab = usePrayerSettings((s) => s.madhab);
  const alertsOn = useNotificationSettings((s) => Object.values(s.alerts).some((a) => a.mode !== 'off'));

  const isToday = isSameDay(date, now);
  const nextIsOnDate = window ? isSameDay(window.next.time, date) : false;

  const step = (delta: number) => {
    haptics.select();
    setOffset((o) => o + delta);
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable onPress={() => router.navigate('/')} style={styles.headerSide} accessibilityRole="button" accessibilityLabel={t('tabs.home')}>
          <Icon name="arrow-back" color="text" />
        </Pressable>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text variant="title" accessibilityRole="header" style={{ fontSize: 22 }}>
            {t('prayerSettings.screenTitle')}
          </Text>
          {location ? (
            <Pressable
              onPress={() => router.push('/location')}
              style={styles.location}
              accessibilityRole="button"
              accessibilityLabel={`${location.label}. ${t('home.changeLocation')}`}>
              <Icon name="location-sharp" size={14} color="primary" />
              <Text variant="bodyStrong" numberOfLines={1}>
                {location.label}
              </Text>
            </Pressable>
          ) : null}
        </View>
        <Pressable onPress={() => router.push('/calendar')} style={styles.headerSide} accessibilityRole="button" accessibilityLabel={t('calendar.title')}>
          <Icon name="calendar" color="primary" />
        </Pressable>
      </View>

      {!location ? (
        <LocationPrompt />
      ) : (
        <>
          <View style={[styles.dateBar, { backgroundColor: colors.surfaceAlt }]}>
            <Pressable onPress={() => step(-1)} style={styles.arrow} accessibilityRole="button" accessibilityLabel={t('common.yesterday')}>
              <Icon name="chevron-back" color="text" />
            </Pressable>
            <Pressable style={{ flex: 1 }} onPress={() => offset !== 0 && setOffset(0)} accessibilityRole="button">
              <Text variant="bodyStrong" align="center">
                {`${formatWeekday(date, locale)}, ${formatDateShort(date, locale)}`}
              </Text>
              <Text variant="caption" align="center">
                {formatHijri(hijri, lang)}
              </Text>
            </Pressable>
            <Pressable onPress={() => step(1)} style={styles.arrow} accessibilityRole="button" accessibilityLabel={t('common.tomorrow')}>
              <Icon name="chevron-forward" color="text" />
            </Pressable>
          </View>

          {schedule ? (
            <PrayerRows schedule={schedule} next={nextIsOnDate ? window?.next.name : null} current={isToday ? (active?.name ?? null) : null} />
          ) : null}

          {schedule ? (
            <View style={styles.night}>
              <Text variant="caption" color="textMuted">
                {t('prayers.midnight')} · {formatTime(schedule.midnight, locale)}
              </Text>
              <Text variant="caption" color="textMuted">
                {t('prayers.lastThird')} · {formatTime(schedule.lastThird, locale)}
              </Text>
            </View>
          ) : null}

          <Section>
            <ListRow
              icon="notifications"
              title={t('notifications.short')}
              value={alertsOn ? t('common.on') : t('common.off')}
              onPress={() => router.push('/settings/notifications')}
            />
            <Divider />
            <ListRow
              icon="settings-sharp"
              title={t('prayerSettings.calculation')}
              subtitle={`${METHODS[method].label} · ${t(`prayerSettings.asrShort.${madhab}`)}`}
              onPress={() => router.push('/settings/prayer')}
            />
          </Section>

          <Section>
            <ListRow icon="checkmark-done-outline" title={t('tracker.title')} subtitle={t('tracker.logToday')} onPress={() => router.push('/tracker')} />
            <Divider />
            <ListRow icon="moon-outline" title={t('ramadan.title')} onPress={() => router.push('/ramadan')} />
          </Section>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center' },
  headerSide: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  location: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 28 },
  dateBar: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, paddingVertical: spacing.sm },
  arrow: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  night: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.sm, paddingHorizontal: spacing.xs },
});
