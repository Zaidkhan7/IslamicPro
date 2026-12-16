import { router } from 'expo-router';
import { View } from 'react-native';

import { ADHKAR_CATEGORIES, hasPendingReview } from '@/content/adhkar';
import { useI18n } from '@/i18n';
import { spacing } from '@/theme';
import { Card, Divider, Icon, ListRow, Screen, Section, Text } from '@/ui';

export default function AdhkarIndex() {
  const { t, lang } = useI18n();
  return (
    <Screen edgeTop={false}>
      <Section>
        {ADHKAR_CATEGORIES.map((c, i) => (
          <View key={c.id}>
            {i > 0 ? <Divider /> : null}
            <ListRow
              icon={c.icon}
              title={lang === 'ar' ? c.title.ar : c.title.en}
              value={String(c.items.length)}
              onPress={() => router.push({ pathname: '/adhkar/[id]', params: { id: c.id } })}
            />
          </View>
        ))}
      </Section>
      {hasPendingReview() ? (
        <Card tone="accent" style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Icon name="ribbon-outline" color="accent" />
          <Text variant="caption" style={{ flex: 1 }}>
            {t('adhkar.reviewNotice')}
          </Text>
        </Card>
      ) : null}
    </Screen>
  );
}
