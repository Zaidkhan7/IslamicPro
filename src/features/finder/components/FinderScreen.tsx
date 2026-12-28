import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { LocationPrompt } from '@/features/location/components/LocationPrompt';
import { useLocationStore } from '@/features/location/store';
import { useI18n } from '@/i18n';
import { spacing } from '@/theme';
import { Card, Divider, ErrorState, Icon, type IconName, LoadingState, MessageState, Screen, SegmentedControl, Text } from '@/ui';

import { useNearbyPlaces } from '../hooks';
import { PlacesError, placesProvider } from '../service';
import { RADII_METERS, type FinderCategory, type RadiusMeters } from '../types';
import { PlaceRow, openInMaps } from './PlaceRow';
import { PlacesMap } from './PlacesMap';

type View_ = 'list' | 'map';

const ICONS: Record<FinderCategory, IconName> = { mosque: 'business-outline', halal: 'restaurant-outline' };

/** Shared screen for the mosque finder and the halal food finder. */
export function FinderScreen({ category }: { category: FinderCategory }) {
  const { t, lang } = useI18n();
  const location = useLocationStore((s) => s.location);
  const [view, setView] = useState<View_>('list');
  const [radiusMeters, setRadius] = useState<RadiusMeters>(5000);
  const query = useNearbyPlaces(category, location, radiusMeters, lang);

  if (!location) {
    return (
      <Screen edgeTop={false}>
        <LocationPrompt />
      </Screen>
    );
  }

  if (!placesProvider.isConfigured) {
    return (
      <Screen edgeTop={false}>
        <MessageState icon="construct-outline" title={t('finder.notConfiguredTitle')} body={t('finder.notConfiguredBody')} />
      </Screen>
    );
  }

  const radiusIndex = RADII_METERS.indexOf(radiusMeters);
  const wider = RADII_METERS[radiusIndex + 1];
  const places = query.data ?? [];

  let results;
  if (query.isPending) {
    results = <LoadingState label={t('finder.searching')} />;
  } else if (query.isError) {
    const code = query.error instanceof PlacesError ? query.error.code : 'unavailable';
    results =
      code === 'rate_limited' ? (
        <MessageState icon="hourglass-outline" title={t('finder.rateLimitedTitle')} body={t('finder.rateLimitedBody')} />
      ) : code === 'not_configured' ? (
        <MessageState icon="construct-outline" title={t('finder.notConfiguredTitle')} body={t('finder.notConfiguredBody')} />
      ) : (
        <ErrorState message={t('finder.unavailable')} onRetry={() => query.refetch()} />
      );
  } else if (places.length === 0) {
    results = (
      <MessageState
        icon="search-outline"
        title={t(category === 'mosque' ? 'finder.emptyMosques' : 'finder.emptyHalal')}
        body={wider ? t('finder.tryWider') : undefined}
        actionLabel={wider ? t('finder.searchKm', { km: wider / 1000 }) : undefined}
        onAction={wider ? () => setRadius(wider) : undefined}
      />
    );
  } else if (view === 'map') {
    results = <PlacesMap center={location} radiusMeters={radiusMeters} places={places} onSelect={openInMaps} />;
  } else {
    results = (
      <Card padded={false}>
        {places.map((p, i) => (
          <View key={p.id}>
            {i > 0 ? <Divider /> : null}
            <PlaceRow place={p} icon={ICONS[category]} />
          </View>
        ))}
      </Card>
    );
  }

  return (
    <Screen edgeTop={false}>
      <SegmentedControl
        accessibilityLabel={t('finder.viewLabel')}
        value={view}
        onChange={setView}
        options={[
          { value: 'list', label: t('finder.list') },
          { value: 'map', label: t('finder.map') },
        ]}
      />
      <View style={{ gap: spacing.xs }}>
        <Text variant="label" color="textMuted">
          {t('finder.radius')}
        </Text>
        <SegmentedControl
          accessibilityLabel={t('finder.radius')}
          value={radiusMeters}
          onChange={setRadius}
          options={RADII_METERS.map((r) => ({ value: r, label: t('finder.km', { value: r / 1000 }) }))}
        />
      </View>

      <View style={styles.summary}>
        <Icon name="location-sharp" size={16} color="primary" />
        <Text variant="caption" color="textMuted" style={{ flex: 1 }} numberOfLines={1}>
          {query.isSuccess ? t('finder.resultsNear', { count: places.length, place: location.label }) : location.label}
        </Text>
      </View>

      {category === 'halal' ? (
        <Card tone="accent" style={styles.note}>
          <Icon name="information-circle-outline" color="accent" />
          <Text variant="caption" style={{ flex: 1 }}>
            {t('finder.halalDisclaimer')}
          </Text>
        </Card>
      ) : null}

      {results}

      <View style={{ gap: spacing.xs }}>
        {/* Google requires this attribution (unlocalised) when results aren't on a Google map. */}
        <Text variant="caption" color="textMuted" align="center">
          {t('finder.poweredBy')} <Text variant="caption" color="textMuted" style={{ fontWeight: '700' }}>Google Maps</Text>
        </Text>
        <Text variant="caption" color="textMuted" align="center">
          {t('finder.privacyNote')}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  note: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
});
