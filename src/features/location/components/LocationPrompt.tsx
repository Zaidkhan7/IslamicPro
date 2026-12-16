import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';
import { spacing } from '@/theme';
import { Button, Card, Icon, Text } from '@/ui';

import { detectLocation } from '../service';

/** Shown until a location is set. Explains why location is needed, in context. */
export function LocationPrompt() {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ message: string; settings: boolean } | null>(null);

  const useGps = async () => {
    setBusy(true);
    setError(null);
    const result = await detectLocation();
    setBusy(false);
    if (!result.ok) {
      setError(
        result.error === 'denied'
          ? { message: t('location.permissionDenied'), settings: !result.canAskAgain }
          : { message: t('location.unavailable'), settings: false },
      );
    }
  };

  return (
    <Card tone="primary" style={{ gap: spacing.md }}>
      <View style={styles.row}>
        <Icon name="location-outline" size={26} color="primary" />
        <Text variant="heading" style={{ flex: 1 }}>
          {t('location.setTitle')}
        </Text>
      </View>
      <Text color="textMuted">{t('location.setBody')}</Text>
      {error ? (
        <Text color="danger" accessibilityLiveRegion="polite">
          {error.message}
        </Text>
      ) : null}
      <View style={styles.actions}>
        <Button label={t('location.useGps')} icon="navigate" onPress={useGps} loading={busy} />
        <Button label={t('location.chooseCity')} variant="ghost" onPress={() => router.push('/location')} />
        {error?.settings ? <Button label={t('common.openSettings')} variant="ghost" onPress={() => Linking.openSettings()} /> : null}
      </View>
      <View style={styles.row}>
        <Icon name="shield-checkmark-outline" size={16} color="textMuted" />
        <Text variant="caption" color="textMuted" style={{ flex: 1 }}>
          {t('location.privacy')}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
