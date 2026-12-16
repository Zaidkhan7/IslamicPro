import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Linking, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { searchCities } from '@/features/location/cities';
import { chooseCity, detectLocation } from '@/features/location/service';
import { useLocationStore } from '@/features/location/store';
import { useI18n } from '@/i18n';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { Button, Card, Divider, Icon, ListRow, Text } from '@/ui';

export default function LocationScreen() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const location = useLocationStore((s) => s.location);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ message: string; settings: boolean } | null>(null);
  const results = useMemo(() => searchCities(query), [query]);

  const useGps = async () => {
    setBusy(true);
    setError(null);
    const r = await detectLocation();
    setBusy(false);
    if (r.ok) router.back();
    else
      setError(
        r.error === 'denied'
          ? { message: t('location.permissionDenied'), settings: !r.canAskAgain }
          : { message: t('location.unavailable'), settings: false },
      );
  };

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: insets.bottom + spacing.xl, gap: spacing.md }}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={{ gap: spacing.md, marginBottom: spacing.md }}>
          {location ? (
            <Card tone="primary">
              <Text variant="caption" color="textMuted">
                {t('location.current')} · {t(`location.source.${location.source}`)}
              </Text>
              <Text variant="bodyStrong">{location.label}</Text>
            </Card>
          ) : null}
          <Button label={t('location.useGps')} icon="navigate" onPress={useGps} loading={busy} fullWidth />
          {error ? (
            <View style={{ gap: spacing.sm }}>
              <Text color="danger">{error.message}</Text>
              {error.settings ? <Button label={t('common.openSettings')} variant="ghost" onPress={() => Linking.openSettings()} /> : null}
            </View>
          ) : null}
          <View style={styles.privacy}>
            <Icon name="shield-checkmark-outline" size={16} color="textMuted" />
            <Text variant="caption" color="textMuted" style={{ flex: 1 }}>
              {t('location.privacy')}
            </Text>
          </View>
          <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Icon name="search" size={18} color="textMuted" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t('location.searchCity')}
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { color: colors.text }]}
              accessibilityLabel={t('location.searchCity')}
              autoCorrect={false}
              returnKeyType="search"
            />
          </View>
        </View>
      }
      data={results}
      keyExtractor={(c) => `${c.name}-${c.countryCode}`}
      ItemSeparatorComponent={Divider}
      renderItem={({ item, index }) => (
        <View
          style={[
            { backgroundColor: colors.surface },
            index === 0 && { borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
            index === results.length - 1 && { borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg },
          ]}>
          <ListRow
            title={lang === 'ar' && item.nameAr ? item.nameAr : item.name}
            subtitle={item.country}
            onPress={() => {
              chooseCity(item, lang);
              router.back();
            }}
          />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  privacy: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.lg,
    minHeight: MIN_TOUCH,
  },
  input: { flex: 1, fontSize: 16, paddingVertical: spacing.sm },
});
