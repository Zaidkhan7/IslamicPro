import Constants from 'expo-constants';

import { usesUmmAlQura } from '@/features/calendar/hijri';
import { useI18n } from '@/i18n';
import { Card, Screen, Text } from '@/ui';

export default function AboutScreen() {
  const { t } = useI18n();
  return (
    <Screen edgeTop={false}>
      <Card style={{ gap: 12 }}>
        <Text>{t('about.body')}</Text>
        <Text variant="caption" color="textMuted">
          Hijri engine: {usesUmmAlQura() ? 'Umm al-Qura (ICU)' : 'Tabular arithmetic (fallback)'}
        </Text>
        <Text variant="caption" color="textMuted">
          Version {Constants.expoConfig?.version ?? '—'}
        </Text>
      </Card>
    </Screen>
  );
}
