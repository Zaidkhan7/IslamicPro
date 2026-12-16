import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { DHIKR } from '@/content/adhkar';
import { useI18n } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';
import { ArabicText, Card, Icon, Text } from '@/ui';

const ROTATION = Object.keys(DHIKR);

function dayOfYear(d: Date): number {
  return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86_400_000);
}

/**
 * Rotating dhikr from the cited adhkar set. (Stands in for "Verse of the day"
 * until the verified Quran source is integrated: no hand-typed verses.)
 */
export function DhikrOfTheDay({ date }: { date: Date }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const d = DHIKR[ROTATION[dayOfYear(date) % ROTATION.length]];

  return (
    <Card
      onPress={() => router.push('/adhkar')}
      accessibilityLabel={`${t('home.dhikrOfDay')}: ${d.transliteration}. ${d.translation.en}`}
      style={[styles.card, { borderColor: colors.accent, backgroundColor: colors.accentMuted }]}>
      <View style={styles.row}>
        <View style={[styles.badge, { borderColor: colors.accent }]}>
          <MaterialCommunityIcons name="star-four-points-outline" size={24} color={colors.accent} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text variant="bodyStrong">{t('home.dhikrOfDay')}</Text>
          <ArabicText size={22} numberOfLines={2}>
            {d.arabic}
          </ArabicText>
          <Text variant="caption" color="textMuted" numberOfLines={2}>
            “{d.translation.en}”
          </Text>
          <Text variant="caption" color="textMuted" style={{ fontSize: 11 }}>
            {d.references[0]}
          </Text>
        </View>
        <Icon name="chevron-forward" size={18} color="textMuted" />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  badge: { width: 48, height: 48, borderRadius: radius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
