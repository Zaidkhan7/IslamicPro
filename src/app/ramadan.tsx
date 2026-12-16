import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { LocationPrompt } from '@/features/location/components/LocationPrompt';
import { useLocationStore } from '@/features/location/store';
import { usePrayerSettingsValue } from '@/features/prayer/store';
import { useNextFastingMoment, useRamadanInfo } from '@/features/ramadan/hooks';
import { ramadanTimetable, remainingMakeUp, type FastStatus } from '@/features/ramadan/ramadan';
import { useRamadanLog } from '@/features/ramadan/store';
import { useNow } from '@/hooks/useNow';
import { useI18n } from '@/i18n';
import { formatCountdown, formatDateLong, formatDateShort, formatTime, isSameDay } from '@/lib/format';
import { haptics } from '@/lib/haptics';
import { radius, spacing, useTheme } from '@/theme';
import { Divider, GeometricPattern, ListRow, Screen, Section, Stepper, Text } from '@/ui';

const NEXT: Record<'none' | FastStatus, FastStatus | null> = { none: 'fasted', fasted: 'not_fasted', not_fasted: null };

export default function RamadanScreen() {
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const now = useNow();
  const info = useRamadanInfo(now);
  const next = useNextFastingMoment(now);
  const location = useLocationStore((s) => s.location);
  const settings = usePrayerSettingsValue();
  const yearLog = useRamadanLog((s) => s.years[info.hijriYear]);
  const setDay = useRamadanLog((s) => s.setDay);
  const setMadeUp = useRamadanLog((s) => s.setMadeUp);
  const days = yearLog?.days ?? {};
  const madeUp = yearLog?.madeUp ?? 0;

  const timetable = useMemo(
    () => (location ? ramadanTimetable(info, location, settings) : []),
    [info, location, settings],
  );

  return (
    <Screen edgeTop={false}>
      <View style={[styles.hero, { backgroundColor: colors.heroTo }]}>
        <GeometricPattern color={colors.accent} opacity={0.18} from={colors.heroFrom} to={colors.heroTo} />
        <View style={styles.heroContent}>
          {info.inRamadan ? (
            <>
              <Text variant="title" style={{ color: colors.heroText }}>
                {t('ramadan.mubarak')}
              </Text>
              <Text style={{ color: colors.heroMuted }}>{t('ramadan.day', { day: info.dayOfRamadan ?? 0, total: info.length })}</Text>
              {next ? (
                <View style={{ marginTop: spacing.md }}>
                  <Text variant="caption" style={{ color: colors.heroMuted }}>
                    {next.kind === 'suhoor' ? t('ramadan.suhoorEnds') : t('ramadan.iftar')} · {formatTime(next.time, locale)}
                  </Text>
                  <Text variant="display" tabular style={{ color: colors.heroText }}>
                    {formatCountdown(next.time.getTime() - now.getTime())}
                  </Text>
                </View>
              ) : null}
            </>
          ) : (
            <>
              <Text variant="title" style={{ color: colors.heroText }}>
                {t('ramadan.untilRamadan', { count: info.daysUntil, year: info.hijriYear })}
              </Text>
              <Text style={{ color: colors.heroMuted }}>{t('ramadan.expected', { date: formatDateLong(info.start, locale) })}</Text>
            </>
          )}
        </View>
      </View>

      {!location ? <LocationPrompt /> : null}

      <Section title={t('ramadan.fastingLog')} footer={t('ramadan.tapToLog')}>
        <View style={styles.grid}>
          {Array.from({ length: info.length }, (_, i) => i + 1).map((day) => {
            const status = days[day];
            const future = !info.inRamadan || (info.dayOfRamadan ?? 0) < day;
            const bg = status === 'fasted' ? colors.primary : status === 'not_fasted' ? colors.accent : colors.surfaceAlt;
            return (
              <Pressable
                key={day}
                disabled={future}
                onPress={() => {
                  haptics.select();
                  setDay(info.hijriYear, day, NEXT[status ?? 'none']);
                }}
                accessibilityRole="button"
                accessibilityState={{ disabled: future }}
                accessibilityLabel={`${day}: ${status === 'fasted' ? t('ramadan.fasted') : status === 'not_fasted' ? t('ramadan.notFasted') : '—'}`}
                style={[styles.day, { backgroundColor: bg, opacity: future ? 0.4 : 1 }]}>
                <Text variant="caption" style={{ fontWeight: '700', color: status ? colors.onPrimary : colors.text }}>
                  {day}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Divider />
        <ListRow title={t('ramadan.makeUpRemaining')} value={String(remainingMakeUp(days, madeUp))} />
        <Divider />
        <ListRow
          title={t('ramadan.madeUp')}
          right={<Stepper value={madeUp} min={0} max={30} onChange={(v) => setMadeUp(info.hijriYear, v)} accessibilityLabel={t('ramadan.madeUp')} />}
        />
      </Section>

      {timetable.length ? (
        <Section title={t('ramadan.timetable')} footer={t('ramadan.timesNote')}>
          <View style={[styles.ttRow, styles.ttHead]}>
            <Text variant="label" color="textMuted" style={styles.ttDay}>
              #
            </Text>
            <Text variant="label" color="textMuted" style={styles.ttDate}>
              {t('calendar.gregorian')}
            </Text>
            <Text variant="label" color="textMuted" style={styles.ttTime}>
              {t('ramadan.suhoorEnds')}
            </Text>
            <Text variant="label" color="textMuted" style={styles.ttTime}>
              {t('ramadan.iftar')}
            </Text>
          </View>
          {timetable.map((row) => {
            const today = isSameDay(row.date, now);
            return (
              <View key={row.day} style={[styles.ttRow, today && { backgroundColor: colors.primaryMuted }]}>
                <Text variant="caption" style={styles.ttDay} tabular>
                  {row.day}
                </Text>
                <Text variant="caption" style={styles.ttDate}>
                  {formatDateShort(row.date, locale)}
                </Text>
                <Text variant="caption" style={styles.ttTime} tabular>
                  {formatTime(row.suhoorEnds, locale)}
                </Text>
                <Text variant="caption" style={styles.ttTime} tabular>
                  {formatTime(row.iftar, locale)}
                </Text>
              </View>
            );
          })}
        </Section>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.xl, overflow: 'hidden' },
  heroContent: { padding: spacing.xl, gap: spacing.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, padding: spacing.lg },
  day: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  ttRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  ttHead: { paddingTop: spacing.md },
  ttDay: { width: 28 },
  ttDate: { flex: 1 },
  ttTime: { width: 84 },
});
