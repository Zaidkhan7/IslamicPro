import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';
import { spacing } from '@/theme';
import { Button, Card, Text } from '@/ui';

import { getPermissionState, requestPermission, syncPrayerNotifications, type PermissionState } from './scheduler';
import { useNotificationSettings } from './store';

/** On Home: asks to allow notifications, without which no adhan can sound at prayer time. */
export function AdhanPermissionCard() {
  const { t } = useI18n();
  const dismissed = useNotificationSettings((s) => s.promptDismissed);
  const dismiss = useNotificationSettings((s) => s.dismissPrompt);
  const wanted = useNotificationSettings((s) => Object.values(s.alerts).some((a) => a.mode !== 'off'));
  const [permission, setPermission] = useState<PermissionState | null>(null);

  const refresh = useCallback(() => {
    getPermissionState()
      .then(setPermission)
      .catch(() => {});
  }, []);

  useEffect(() => {
    refresh();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  if (dismissed || !wanted || permission === null || permission === 'granted') return null;

  const enable = async () => {
    const result = await requestPermission();
    setPermission(result);
    if (result === 'granted') await syncPrayerNotifications();
    else if (permission === 'denied') await Linking.openSettings();
  };

  return (
    <Card tone="accent" style={styles.card}>
      <Text variant="heading">{t('notifications.promptTitle')}</Text>
      <Text color="textMuted">{t('notifications.promptBody')}</Text>
      <View style={styles.actions}>
        <Button
          label={permission === 'denied' ? t('common.openSettings') : t('notifications.enable')}
          onPress={() => void enable().catch((e) => console.warn('[notifications] permission failed', e))}
        />
        <Button label={t('notifications.notNow')} variant="ghost" onPress={dismiss} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
