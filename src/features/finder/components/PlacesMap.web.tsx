import type { LatLng } from '@/features/prayer/engine';
import { useI18n } from '@/i18n';
import { MessageState } from '@/ui';

import type { PlaceWithDistance } from '../types';

interface Props {
  center: LatLng;
  radiusMeters: number;
  places: PlaceWithDistance[];
  onSelect: (place: PlaceWithDistance) => void;
}

/**
 * Web version: react-native-maps has no web support and crashes on import.
 * Each list row still links to the place on Google Maps.
 */
export function PlacesMap(_props: Props) {
  const { t } = useI18n();
  return <MessageState icon="map-outline" title={t('finder.mapUnavailable')} body={t('finder.mapWebNote')} />;
}
