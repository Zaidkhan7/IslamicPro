import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { FARD_PRAYERS } from '@/features/prayer/engine';
import { useTracker } from '@/features/tracker/store';
import { bestStreak, currentStreak, dayKey, lastSevenDays, onTimeRate, PRAYER_STATUSES, type PrayerStatus } from '@/features/tracker/stats';
import { useNow } from '@/hooks/useNow';
import { useI18n } from '@/i18n';
import { formatWeekday } from '@/lib/format';
import { haptics } from '@/lib/haptics';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { Card, Divider, Icon, ListRow, Screen, Section, Text } from '@/ui';

export default function TrackerScreen() {
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const now = useNow(60_000);
  const { logs, setStatus, nudgeEnabled, setNudgeEnabled } = useTracker();
  const todayKey = dayKey(now);
  const today = logs[todayKey] ?? {};
  const streak = currentStreak(logs, now);
  const best = bestStreak(logs);
  const week = lastSevenDays(logs, now);
  const rate = onTimeRate(week);

  const statusColor = (s: PrayerStatus) => (s === 'on_time' ? colors.primary : s === 'late' ? colors.accent : colors.textMuted);

  return (
    <Screen edgeTop={false}>
      <Card tone="primary" style={styles.streakCard}>
        <Icon name="leaf-outline" size={30} color="primary" />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="heading">{t('tracker.streak', { count: streak })}</Text>
          <Text variant="caption" color="textMuted">
            {t('tracker.streakHint')}
            {best > 0 ? ` · ${t('tracker.best', { count: best })}` : ''}
          </Text>
        </View>
      </Card>

      <Section title={t('tracker.logToday')}>
        {FARD_PRAYERS.map((p, i) => (
          <View key={p}>
            {i > 0 ? <Divider /> : null}
            <View style={styles.prayerRow}>
              <Text variant="bodyStrong" style={{ flex: 1 }}>
                {t(`prayers.${p}`)}
              </Text>
              <View style={styles.statusRow} accessibilityRole="radiogroup" accessibilityLabel={t(`prayers.${p}`)}>
                {PRAYER_STATUSES.map((s) => {
                  const selected = today[p] === s;
                  return (
                    <Pressable
                      key={s}
                      onPress={() => {
                        haptics.select();
                        setStatus(todayKey, p, selected ? null : s);
                      }}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selected }}
                      style={[
                        styles.status,
                        { borderColor: selected ? statusColor(s) : colors.border, backgroundColor: selected ? statusColor(s) : 'transparent' },
                      ]}>
                      <Text variant="caption" style={{ fontWeight: '600', color: selected ? colors.onPrimary : colors.text }}>
                        {t(`tracker.status.${s}`)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        ))}
      </Section>

      <Section title={t('tracker.week')} footer={rate != null ? t('tracker.onTimeRate', { percent: Math.round(rate * 100) }) : t('tracker.empty')}>
        <View style={styles.week}>
          {week.map((d) => (
            <View
              key={d.key}
              style={styles.weekDay}
              accessible
              accessibilityLabel={`${formatWeekday(d.date, locale)}: ${d.count}/5`}>
              <Text variant="label" color={d.key === todayKey ? 'primary' : 'textMuted'}>
                {formatWeekday(d.date, locale)}
              </Text>
              {FARD_PRAYERS.map((p) => {
                const s = d.log[p];
                return <View key={p} style={[styles.dot, { backgroundColor: s ? statusColor(s) : colors.surfaceAlt }]} />;
              })}
            </View>
          ))}
        </View>
      </Section>

      <Section footer={t('tracker.privacy')}>
        <ListRow
          icon="moon-outline"
          title={t('tracker.nudge')}
          subtitle={t('tracker.nudgeHint')}
          right={<Switch value={nudgeEnabled} onValueChange={setNudgeEnabled} trackColor={{ true: colors.primary }} accessibilityLabel={t('tracker.nudge')} />}
        />
      </Section>

      <Text variant="caption" color="textMuted" align="center">
        {t('tracker.encourage')}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  streakCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  prayerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, flexWrap: 'wrap' },
  statusRow: { flexDirection: 'row', gap: 6 },
  status: { minHeight: MIN_TOUCH - 8, paddingHorizontal: spacing.md, borderRadius: radius.pill, borderWidth: 1, justifyContent: 'center' },
  week: { flexDirection: 'row', justifyContent: 'space-between', padding: spacing.lg },
  weekDay: { alignItems: 'center', gap: 6, flex: 1 },
  dot: { width: 12, height: 12, borderRadius: 6 },
});
