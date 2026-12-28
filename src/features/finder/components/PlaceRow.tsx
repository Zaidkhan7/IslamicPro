import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { Icon, type IconName, Text } from '@/ui';

import { formatDistance } from '../geo';
import type { PlaceWithDistance } from '../types';

export function openInMaps(place: PlaceWithDistance) {
  const url =
    place.mapsUri ??
    `https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}&query_place_id=${encodeURIComponent(place.id)}`;
  Linking.openURL(url).catch(() => {});
}

export function PlaceRow({ place, icon }: { place: PlaceWithDistance; icon: IconName }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const d = formatDistance(place.distanceKm);
  const distance = d.unit === 'm' ? t('finder.meters', { value: d.value }) : t('finder.km', { value: d.value });

  return (
    <Pressable
      onPress={() => {
        haptics.select();
        openInMaps(place);
      }}
      accessibilityRole="link"
      accessibilityLabel={`${place.name}, ${distance}${place.address ? `, ${place.address}` : ''}`}
      accessibilityHint={t('finder.openHint')}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfacePressed }]}>
      <View style={[styles.iconWrap, { backgroundColor: colors.primaryMuted }]}>
        <Icon name={icon} size={19} color="primary" />
      </View>
      <View style={styles.texts}>
        <Text variant="bodyStrong" numberOfLines={2}>
          {place.name}
        </Text>
        {place.address ? (
          <Text variant="caption" color="textMuted" numberOfLines={2}>
            {place.address}
          </Text>
        ) : null}
        {place.typeLabel ? (
          <Text variant="caption" color="textMuted" numberOfLines={1}>
            {place.typeLabel}
          </Text>
        ) : null}
      </View>
      <View style={styles.side}>
        <Text variant="caption" color="primary" tabular style={{ fontWeight: '600' }}>
          {distance}
        </Text>
        <Icon name="navigate-outline" size={18} color="primary" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_TOUCH + 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  iconWrap: { width: 36, height: 36, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  texts: { flex: 1, gap: 2 },
  side: { alignItems: 'flex-end', gap: 4 },
});
