import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { useI18n } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { Icon, Text } from '@/ui';

import { useQuranSettings } from '../store';
import { useInstalledTranslations } from '../translations';

/** Switches between the translations on the phone, and leads to the others. */
export function TranslationChips() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const installed = useInstalledTranslations();
  const selected = useQuranSettings((s) => s.translation);
  const select = useQuranSettings((s) => s.setTranslation);
  const more = () => router.push('/quran/translations');

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      accessibilityRole="radiogroup"
      accessibilityLabel={t('quran.translationLanguage')}>
      {/* First, so that it stays in view however many are downloaded. */}
      <Pressable onPress={more} accessibilityRole="button" style={({ pressed }) => [styles.chip, { backgroundColor: colors.primaryMuted, opacity: pressed ? 0.7 : 1 }]}>
        <Icon name="language" size={16} color="primary" />
        <Text variant="caption" color="primary" style={styles.label}>
          {t('translations.more')}
        </Text>
      </Pressable>
      {installed.map((item) => {
        const active = item.id === selected;
        // Two in one language are told apart by the translator.
        const twin = installed.some((o) => o.id !== item.id && o.language === item.language);
        return (
          <Pressable
            key={item.id}
            onPress={() => {
              if (active) return;
              haptics.select();
              select(item.id);
            }}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            accessibilityLabel={`${item.label}, ${item.translator}`}
            style={[styles.chip, { backgroundColor: active ? colors.primary : colors.surfaceAlt }]}>
            <Text variant="caption" numberOfLines={1} style={[styles.label, { color: active ? colors.onPrimary : colors.text }]}>
              {twin ? `${item.label} · ${item.translator}` : item.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: MIN_TOUCH - 4,
    maxWidth: 240,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
  },
  label: { fontWeight: '600', flexShrink: 1 },
});
