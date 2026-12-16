import { router, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { ADHKAR_CATEGORIES, CATEGORY_COUNTS, CATEGORY_REFERENCES, DHIKR } from '@/content/adhkar';
import { useI18n } from '@/i18n';
import { spacing } from '@/theme';
import { ArabicText, Button, Card, MessageState, Screen, Text } from '@/ui';

export default function AdhkarCategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const category = ADHKAR_CATEGORIES.find((c) => c.id === id);

  if (!category) {
    return (
      <Screen edgeTop={false}>
        <MessageState icon="alert-circle-outline" title={t('common.error')} />
      </Screen>
    );
  }

  const catRefs = CATEGORY_REFERENCES[category.id];

  return (
    <Screen edgeTop={false}>
      <Stack.Screen options={{ title: lang === 'ar' ? category.title.ar : category.title.en }} />
      {category.items.map((dhikrId) => {
        const d = DHIKR[dhikrId];
        if (!d) return null;
        const count = CATEGORY_COUNTS[category.id]?.[dhikrId] ?? d.count;
        return (
          <Card key={dhikrId} style={{ gap: spacing.md }}>
            <ArabicText size={26} accessibilityLanguage="ar">
              {d.arabic}
            </ArabicText>
            <View style={{ gap: 2 }}>
              <Text variant="label" color="textMuted">
                {t('adhkar.transliteration')}
              </Text>
              <Text style={{ fontStyle: 'italic' }}>{d.transliteration}</Text>
            </View>
            <View style={{ gap: 2 }}>
              <Text variant="label" color="textMuted">
                {t('adhkar.translation')}
              </Text>
              <Text>{d.translation.en}</Text>
            </View>
            {d.note ? (
              <Text variant="caption" color="textMuted">
                {d.note.en}
              </Text>
            ) : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, flexWrap: 'wrap' }}>
              <Text variant="caption" color="accent" style={{ fontWeight: '600' }}>
                {t('adhkar.repeat', { count })}
              </Text>
              {count > 1 ? (
                <Button
                  label={t('adhkar.openInTasbih')}
                  variant="secondary"
                  icon="radio-button-on"
                  onPress={() => router.push({ pathname: '/tasbih', params: { dhikr: dhikrId, target: String(count) } })}
                />
              ) : null}
            </View>
            <Text variant="caption" color="textMuted">
              {t('common.source')}: {(catRefs ?? d.references).join(' · ')}
            </Text>
          </Card>
        );
      })}
    </Screen>
  );
}
