import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { eventsOn, upcomingEvents } from '@/features/calendar/events';
import { formatHijri, fromHijri, hijriMonthName, toHijri, type HijriDate } from '@/features/calendar/hijri';
import { useSettings } from '@/features/settings/store';
import { useI18n } from '@/i18n';
import { formatDateLong, formatDateShort, formatMonthYear, formatWeekday, isSameDay } from '@/lib/format';
import { haptics } from '@/lib/haptics';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { Card, Divider, Icon, ListRow, Screen, Section, Stepper, Text } from '@/ui';

export default function CalendarScreen() {
  const { t, lang, locale } = useI18n();
  const { colors } = useTheme();
  const adjust = useSettings((s) => s.hijriAdjustment);
  const today = useMemo(() => new Date(), []);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(today);

  const days = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const lead = first.getDay(); // Sunday-first grid
    const cells: (Date | null)[] = Array.from({ length: lead }, () => null);
    for (let d = 1; d <= count; d++) cells.push(new Date(month.getFullYear(), month.getMonth(), d));
    while (cells.length % 7) cells.push(null);
    return cells;
  }, [month]);

  const hijriSpan = useMemo(() => {
    const first = toHijri(new Date(month.getFullYear(), month.getMonth(), 1), adjust);
    const last = toHijri(new Date(month.getFullYear(), month.getMonth() + 1, 0), adjust);
    const a = `${hijriMonthName(first.month, lang)} ${first.year}`;
    const b = `${hijriMonthName(last.month, lang)} ${last.year}`;
    return a === b ? a : `${a} – ${b}`;
  }, [month, adjust, lang]);

  const upcoming = useMemo(() => upcomingEvents(today, adjust).slice(0, 8), [today, adjust]);
  const selectedHijri = toHijri(selected, adjust);
  const selectedEvents = eventsOn(selectedHijri);
  const weekdays = useMemo(() => Array.from({ length: 7 }, (_, i) => formatWeekday(new Date(2023, 0, 1 + i), locale)), [locale]);

  const shiftMonth = (d: number) => {
    haptics.select();
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() + d, 1));
  };

  return (
    <Screen edgeTop={false}>
      <Card style={{ gap: spacing.md }}>
        <View style={styles.monthHeader}>
          <Pressable onPress={() => shiftMonth(-1)} style={styles.navBtn} accessibilityRole="button" accessibilityLabel="Previous month">
            <Icon name="chevron-back" color="primary" />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text variant="heading" align="center">
              {formatMonthYear(month, locale)}
            </Text>
            <Text variant="caption" color="accent" align="center">
              {hijriSpan}
            </Text>
          </View>
          <Pressable onPress={() => shiftMonth(1)} style={styles.navBtn} accessibilityRole="button" accessibilityLabel="Next month">
            <Icon name="chevron-forward" color="primary" />
          </Pressable>
        </View>

        <View style={styles.grid}>
          {weekdays.map((w) => (
            <Text key={w} variant="label" color="textMuted" align="center" style={styles.cell}>
              {w}
            </Text>
          ))}
          {days.map((d, i) => {
            if (!d) return <View key={`e${i}`} style={styles.cell} />;
            const h = toHijri(d, adjust);
            const isToday = isSameDay(d, today);
            const isSelected = isSameDay(d, selected);
            const hasEvent = eventsOn(h).length > 0;
            return (
              <Pressable
                key={d.getDate()}
                onPress={() => {
                  haptics.select();
                  setSelected(d);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${formatDateLong(d, locale)}, ${formatHijri(h, lang)}`}
                style={[
                  styles.cell,
                  styles.day,
                  isSelected && { backgroundColor: colors.primary },
                  !isSelected && isToday && { borderWidth: 1, borderColor: colors.primary },
                ]}>
                <Text variant="bodyStrong" style={{ color: isSelected ? colors.onPrimary : colors.text }} tabular>
                  {d.getDate()}
                </Text>
                <Text variant="caption" style={{ color: isSelected ? colors.onPrimary : colors.accent, fontSize: 11, lineHeight: 13 }} tabular>
                  {h.day}
                </Text>
                {hasEvent ? <View style={[styles.eventDot, { backgroundColor: isSelected ? colors.onPrimary : colors.accent }]} /> : null}
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Card tone="primary" style={{ gap: spacing.xs }}>
        <Text variant="bodyStrong">{formatDateLong(selected, locale)}</Text>
        <Text color="primary">{formatHijri(selectedHijri, lang)}</Text>
        {selectedEvents.map((e) => (
          <Text key={e.id} color="accent" style={{ fontWeight: '600' }}>
            {lang === 'ar' ? e.name.ar : e.name.en}
          </Text>
        ))}
      </Card>

      <Section title={t('calendar.upcoming')}>
        {upcoming.map((u, i) => (
          <View key={`${u.event.id}-${u.daysAway}`}>
            {i > 0 ? <Divider /> : null}
            <ListRow
              icon={u.event.kind === 'eid' ? 'star' : 'moon-outline'}
              title={lang === 'ar' ? u.event.name.ar : u.event.name.en}
              subtitle={`${formatDateShort(u.date, locale)} · ${formatHijri(u.hijri, lang)}`}
              value={u.daysAway === 0 ? t('common.today') : t('calendar.inDays', { count: u.daysAway })}
            />
          </View>
        ))}
      </Section>

      <HijriConverter />

      <Text variant="caption" color="textMuted">
        {t('calendar.adjustNote')}
      </Text>
    </Screen>
  );
}

function HijriConverter() {
  const { t, lang, locale } = useI18n();
  const adjust = useSettings((s) => s.hijriAdjustment);
  const [h, setH] = useState<HijriDate>(() => toHijri(new Date(), adjust));
  const result = fromHijri(h, adjust);

  return (
    <Section title={t('calendar.toGregorian')}>
      <ListRow title={t('calendar.year')} right={<Stepper value={h.year} min={1300} max={1600} onChange={(year) => setH({ ...h, year })} accessibilityLabel={t('calendar.year')} />} />
      <Divider />
      <ListRow
        title={t('calendar.month')}
        subtitle={hijriMonthName(h.month, lang)}
        right={<Stepper value={h.month} min={1} max={12} onChange={(month) => setH({ ...h, month })} accessibilityLabel={t('calendar.month')} />}
      />
      <Divider />
      <ListRow title={t('calendar.day')} right={<Stepper value={h.day} min={1} max={30} onChange={(day) => setH({ ...h, day })} accessibilityLabel={t('calendar.day')} />} />
      <Divider />
      <View style={{ padding: spacing.lg }} accessibilityLiveRegion="polite">
        <Text variant="bodyStrong" color={result ? 'primary' : 'danger'}>
          {result ? formatDateLong(result, locale) : t('calendar.invalid')}
        </Text>
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  monthHeader: { flexDirection: 'row', alignItems: 'center' },
  navBtn: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, alignItems: 'center', justifyContent: 'center', paddingVertical: 4 },
  day: { minHeight: MIN_TOUCH + 4, borderRadius: radius.md },
  eventDot: { width: 5, height: 5, borderRadius: 3, marginTop: 1 },
});
