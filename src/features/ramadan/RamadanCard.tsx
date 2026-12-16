import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';
import { formatCountdown, formatTime } from '@/lib/format';
import { radius, spacing, useTheme } from '@/theme';
import { Card, Icon, Text } from '@/ui';

import { useNextFastingMoment, useRamadanInfo } from './hooks';

/** Ramadan mode: shown on Home only during Ramadan. */
export function RamadanCard({ now }: { now: Date }) {
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const info = useRamadanInfo(now);
  const next = useNextFastingMoment(now);
  if (!info.inRamadan || !next) return null;

  const label = next.kind === 'suhoor' ? t('ramadan.suhoorEnds') : t('ramadan.iftar');
  return (
    <Card tone="accent" onPress={() => router.push('/ramadan')} accessibilityLabel={`${t('ramadan.mubarak')}. ${label} ${formatTime(next.time, locale)}`}>
      <View style={styles.row}>
        <View style={[styles.icon, { backgroundColor: colors.surface }]}>
          <Icon name="moon" size={22} color="accent" />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="bodyStrong">{t('ramadan.mubarak')}</Text>
          <Text variant="caption" color="textMuted">
            {t('ramadan.day', { day: info.dayOfRamadan ?? 0, total: info.length })}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text variant="caption" color="textMuted">
            {label} · {formatTime(next.time, locale)}
          </Text>
          <Text variant="heading" tabular color="accent">
            {formatCountdown(next.time.getTime() - now.getTime())}
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  icon: { width: 44, height: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
