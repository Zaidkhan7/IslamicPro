import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { openBrowserAsync } from 'expo-web-browser';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import {
  getPermissionState,
  hasExactAlarmPermission,
  requestExactAlarmPermission,
  requestPermission,
  sendTestNotification,
  syncPrayerNotifications,
  type PermissionState,
} from '@/features/notifications/scheduler';
import { playAdhan, stopAdhan, useAdhanPlayback } from '@/features/notifications/adhanPlayer';
import { FAJR_ADHAN, VOICES, type Muezzin } from '@/features/notifications/sounds';
import { ALERT_MODES, REMINDER_OPTIONS, useNotificationSettings } from '@/features/notifications/store';
import { FARD_PRAYERS } from '@/features/prayer/engine';
import { useI18n } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { Button, Card, Divider, Icon, ListRow, Screen, Section, Text } from '@/ui';

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => {
        haptics.select();
        onPress();
      }}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      style={[
        styles.chip,
        { borderColor: selected ? colors.primary : colors.border, backgroundColor: selected ? colors.primaryMuted : 'transparent' },
      ]}>
      <Text variant="caption" color={selected ? 'primary' : 'text'} style={{ fontWeight: '600' }}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Round icon button beside a muezzin: preview the adhan, or open its source page. */
function RowButton({ icon, label, onPress, active }: { icon: 'play-circle' | 'stop-circle' | 'open-outline'; label: string; onPress: () => void; active?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={4} style={({ pressed }) => [styles.rowButton, { opacity: pressed ? 0.6 : 1 }]}>
      <Icon name={icon} size={icon === 'open-outline' ? 18 : 28} color={active ? 'accent' : icon === 'open-outline' ? 'textMuted' : 'primary'} />
    </Pressable>
  );
}

/** Source link and preview button for a recording. */
function AdhanButtons({ muezzin: m }: { muezzin: Muezzin }) {
  const { t } = useI18n();
  const playing = useAdhanPlayback((s) => s.playing) === m.id;
  return (
    <View style={styles.rowButtons}>
      <RowButton icon="open-outline" label={t('notifications.recordingSource')} onPress={() => void openBrowserAsync(m.source)} />
      <RowButton
        icon={playing ? 'stop-circle' : 'play-circle'}
        active={playing}
        label={playing ? t('notifications.stop') : t('notifications.preview')}
        onPress={() => (playing ? stopAdhan() : playAdhan(m.id))}
      />
    </View>
  );
}

export default function NotificationSettingsScreen() {
  const { t, isRTL } = useI18n();
  const { alerts, muezzin, setMode, setReminder, setMuezzin } = useNotificationSettings();
  const [permission, setPermission] = useState<PermissionState | null>(null);
  const [exact, setExact] = useState(true);
  const [scheduled, setScheduled] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    const p = await getPermissionState();
    setPermission(p);
    setExact(await hasExactAlarmPermission());
    if (p === 'granted') setScheduled((await syncPrayerNotifications()).scheduled);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  if (Platform.OS === 'web') {
    return (
      <Screen edgeTop={false}>
        <Text color="textMuted">{t('notifications.permissionNeeded')}</Text>
      </Screen>
    );
  }

  return (
    <Screen edgeTop={false}>
      {permission && permission !== 'granted' ? (
        <Card tone="accent" style={{ gap: spacing.md }}>
          <Text>{t('notifications.permissionNeeded')}</Text>
          <Button
            label={permission === 'denied' ? t('common.openSettings') : t('notifications.enable')}
            onPress={async () => {
              if (permission === 'denied') {
                const again = await requestPermission();
                if (again !== 'granted') Linking.openSettings();
              } else await requestPermission();
              await refresh();
            }}
          />
        </Card>
      ) : null}

      {permission === 'granted' && !exact ? (
        <Card tone="accent" style={{ gap: spacing.md }}>
          <Text>{t('notifications.exactAlarmNote')}</Text>
          <Button
            label={t('notifications.allowExact')}
            variant="secondary"
            onPress={async () => {
              await requestExactAlarmPermission().catch(() => false);
              await refresh();
            }}
          />
        </Card>
      ) : null}

      {FARD_PRAYERS.map((p) => (
        <Section key={p} title={t(`prayers.${p}`)}>
          <View style={styles.block}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} accessibilityRole="radiogroup">
              {ALERT_MODES.map((m) => (
                <Chip key={m} label={t(`notifications.mode.${m}`)} selected={alerts[p].mode === m} onPress={() => setMode(p, m)} />
              ))}
            </ScrollView>
            <Text variant="caption" color="textMuted">
              {t('notifications.reminder')}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} accessibilityRole="radiogroup">
              {REMINDER_OPTIONS.map((min) => (
                <Chip
                  key={min}
                  label={min === 0 ? t('notifications.noReminder') : t('common.minutes', { count: min })}
                  selected={alerts[p].reminderMinutes === min}
                  onPress={() => setReminder(p, min)}
                />
              ))}
            </ScrollView>
          </View>
        </Section>
      ))}

      <Section title={t('notifications.muezzin')} footer={t('notifications.muezzinFooter')}>
        <ListRow title={t('notifications.systemSound')} selected={muezzin === 'system'} onPress={() => setMuezzin('system')} />
        {VOICES.map((m) => (
          <View key={m.id}>
            <Divider />
            <ListRow
              title={isRTL ? m.arabic : m.name}
              subtitle={`${m.credit} · ${m.licence}`}
              selected={muezzin === m.id}
              onPress={() => setMuezzin(m.id)}
              right={<AdhanButtons muezzin={m} />}
            />
          </View>
        ))}
      </Section>

      {FAJR_ADHAN && muezzin !== 'system' ? (
        <Section title={t('notifications.fajrOnly')} footer={t('notifications.fajrFooter')}>
          <ListRow
            title={isRTL ? FAJR_ADHAN.arabic : FAJR_ADHAN.name}
            subtitle={`${FAJR_ADHAN.credit} · ${FAJR_ADHAN.licence}`}
            right={<AdhanButtons muezzin={FAJR_ADHAN} />}
          />
        </Section>
      ) : null}

      {permission === 'granted' ? (
        <View style={{ gap: spacing.sm }}>
          {scheduled != null ? (
            <Text variant="caption" color="textMuted" align="center">
              {t('notifications.scheduled', { count: scheduled })}
            </Text>
          ) : null}
          <Button label={t('notifications.test')} variant="ghost" icon="paper-plane-outline" onPress={() => void sendTestNotification()} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: { padding: spacing.md, gap: spacing.sm },
  chips: { gap: spacing.sm, paddingVertical: 2 },
  rowButtons: { flexDirection: 'row', alignItems: 'center' },
  rowButton: { width: 40, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  chip: {
    minHeight: MIN_TOUCH - 8,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
  },
});
