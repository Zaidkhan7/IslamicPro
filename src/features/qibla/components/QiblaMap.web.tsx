import type { LatLng } from '@/features/prayer/engine';
import { useI18n } from '@/i18n';
import { MessageState } from '@/ui';

/**
 * Web version of QiblaMap. react-native-maps has no web support and crashes
 * on import, so this file (picked by Metro on web) never imports it.
 */
export function QiblaMap(_props: { from: LatLng }) {
  const { t } = useI18n();
  return <MessageState icon="map-outline" title={t('qibla.map')} body="The map view is not available on web." />;
}
