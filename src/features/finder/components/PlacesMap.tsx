import Constants from 'expo-constants';
import { Platform, StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import type { LatLng } from '@/features/prayer/engine';
import { useI18n } from '@/i18n';
import { radius, useTheme } from '@/theme';
import { MessageState } from '@/ui';

import type { PlaceWithDistance } from '../types';

const hasAndroidKey = Boolean((Constants.expoConfig?.android as { config?: { googleMaps?: { apiKey?: string } } } | undefined)?.config?.googleMaps?.apiKey);

interface Props {
  center: LatLng;
  radiusMeters: number;
  places: PlaceWithDistance[];
  onSelect: (place: PlaceWithDistance) => void;
}

/** Google Maps on Android, Apple Maps on iOS (no key needed). */
export function PlacesMap({ center, radiusMeters, places, onSelect }: Props) {
  const { t } = useI18n();
  const { colors } = useTheme();

  if (Platform.OS === 'android' && !hasAndroidKey) {
    return <MessageState icon="map-outline" title={t('finder.mapUnavailable')} body={t('finder.mapNeedsKey')} />;
  }

  // ~111 km per degree of latitude; show the whole search circle.
  const delta = (radiusMeters / 1000 / 111) * 2.2;

  return (
    <View style={[styles.mapWrap, { borderColor: colors.border }]}>
      <MapView
        style={StyleSheet.absoluteFill}
        initialRegion={{ latitude: center.latitude, longitude: center.longitude, latitudeDelta: delta, longitudeDelta: delta }}
        showsUserLocation
        rotateEnabled={false}
        pitchEnabled={false}
        accessibilityLabel={t('finder.mapLabel', { count: places.length })}>
        {places.map((p) => (
          <Marker
            key={p.id}
            coordinate={{ latitude: p.latitude, longitude: p.longitude }}
            title={p.name}
            description={p.address ?? undefined}
            pinColor={colors.primary}
            onCalloutPress={() => onSelect(p)}
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  mapWrap: { height: 420, borderRadius: radius.lg, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth },
});
