import Constants from 'expo-constants';
import { Platform, StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

import type { LatLng } from '@/features/prayer/engine';
import { useI18n } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';
import { MessageState, Text } from '@/ui';

import { greatCirclePath, KAABA } from '../math';

const hasAndroidKey = Boolean((Constants.expoConfig?.android as { config?: { googleMaps?: { apiKey?: string } } } | undefined)?.config?.googleMaps?.apiKey);

/** Map with the great-circle line to the Kaaba. iOS uses Apple Maps (no key needed). */
export function QiblaMap({ from }: { from: LatLng }) {
  const { t } = useI18n();
  const { colors } = useTheme();

  if (Platform.OS === 'web' || (Platform.OS === 'android' && !hasAndroidKey)) {
    return (
      <MessageState
        icon="map-outline"
        title={t('qibla.map')}
        body="Map view needs a Google Maps API key on Android (GOOGLE_MAPS_ANDROID_API_KEY). See docs/SETUP.md."
      />
    );
  }

  const path = greatCirclePath(from, KAABA, 96);
  const lats = path.map((p) => p.latitude);
  const lngs = path.map((p) => p.longitude);
  const region = {
    latitude: (Math.max(...lats) + Math.min(...lats)) / 2,
    longitude: (Math.max(...lngs) + Math.min(...lngs)) / 2,
    latitudeDelta: Math.max(4, (Math.max(...lats) - Math.min(...lats)) * 1.4),
    longitudeDelta: Math.max(4, (Math.max(...lngs) - Math.min(...lngs)) * 1.4),
  };

  return (
    <View style={{ gap: spacing.sm }}>
      <View style={[styles.mapWrap, { borderColor: colors.border }]}>
        <MapView style={StyleSheet.absoluteFill} initialRegion={region} rotateEnabled={false} pitchEnabled={false} accessibilityLabel={t('qibla.mapNote')}>
          <Polyline coordinates={path} strokeColor={colors.accent} strokeWidth={4} geodesic />
          <Marker coordinate={from} title={t('qibla.you')} pinColor={colors.primary} />
          <Marker coordinate={KAABA} title={t('qibla.kaaba')} />
        </MapView>
      </View>
      <Text variant="caption" color="textMuted" align="center">
        {t('qibla.mapNote')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  mapWrap: { height: 380, borderRadius: radius.lg, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth },
});
