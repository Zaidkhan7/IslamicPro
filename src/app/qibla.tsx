import { Stack } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LocationPrompt } from '@/features/location/components/LocationPrompt';
import { useLocationStore } from '@/features/location/store';
import { CompassView } from '@/features/qibla/components/CompassView';
import { QiblaCamera } from '@/features/qibla/components/QiblaCamera';
import { QiblaMap } from '@/features/qibla/components/QiblaMap';
import { distanceKm, qiblaBearing } from '@/features/qibla/math';
import { useHeading } from '@/features/qibla/useHeading';
import { useI18n } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';
import { Card, Icon, MosqueSkyline, SegmentedControl, Text } from '@/ui';

type Mode = 'compass' | 'map' | 'ar';

export default function QiblaScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const location = useLocationStore((s) => s.location);
  const [mode, setMode] = useState<Mode>('compass');
  const { heading, lowAccuracy, status } = useHeading();

  const accuracyText =
    status === 'unavailable' ? t('qibla.accuracy.none') : lowAccuracy ? t('qibla.accuracy.low') : t('qibla.accuracy.high');

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: t('qibla.screenTitle'), headerTitleAlign: 'center' }} />
      <View style={styles.skyline} pointerEvents="none">
        <MosqueSkyline color={colors.skyline} height={170} opacity={0.95} />
      </View>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 180 }]}>
        {!location ? (
          <LocationPrompt />
        ) : (
          <>
            <SegmentedControl
              accessibilityLabel={t('qibla.title')}
              value={mode}
              onChange={setMode}
              options={[
                { value: 'compass', label: t('qibla.compass') },
                { value: 'map', label: t('qibla.map') },
                { value: 'ar', label: t('qibla.ar') },
              ]}
            />

            {mode === 'compass' ? <CompassView bearing={qiblaBearing(location)} heading={heading} /> : null}
            {mode === 'map' ? <QiblaMap from={location} /> : null}
            {mode === 'ar' ? <QiblaCamera bearing={qiblaBearing(location)} heading={heading} /> : null}

            <View
              style={styles.reading}
              accessible
              accessibilityLabel={`${t('qibla.bearing', { degrees: Math.round(qiblaBearing(location)) })}. ${t('qibla.distance', { km: Math.round(distanceKm(location)) })}`}>
              <Text tabular style={{ fontSize: 44, lineHeight: 52, fontWeight: '700', color: colors.text }}>
                {Math.round(qiblaBearing(location))}°
              </Text>
              <Text variant="bodyStrong">{t('qibla.faceDirection')}</Text>
              <Text variant="caption" color="textMuted">
                {t('qibla.distance', { km: Math.round(distanceKm(location)) })} · {location.label}
              </Text>
            </View>

            {mode !== 'map' ? (
              <View style={[styles.pill, { backgroundColor: colors.highlight }]}>
                <Icon name="location-sharp" size={16} color="primary" />
                <Text variant="caption" color="primary" style={{ fontWeight: '600' }}>
                  {accuracyText}
                </Text>
              </View>
            ) : null}

            {mode !== 'map' && status === 'ok' && lowAccuracy ? (
              <Card tone="accent" style={styles.note}>
                <Icon name="sync-outline" color="accent" />
                <Text variant="caption" style={{ flex: 1 }}>
                  {t('qibla.calibrate')}
                </Text>
              </Card>
            ) : null}
            {mode !== 'map' && status === 'unavailable' ? (
              <Card tone="accent" style={styles.note}>
                <Icon name="information-circle-outline" color="accent" />
                <Text variant="caption" style={{ flex: 1 }}>
                  {t('qibla.noHeading')}
                </Text>
              </Card>
            ) : null}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, width: '100%', maxWidth: 720, alignSelf: 'center' },
  skyline: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  reading: { alignItems: 'center', gap: 2 },
  pill: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.lg, minHeight: 36, borderRadius: radius.md },
  note: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
});
