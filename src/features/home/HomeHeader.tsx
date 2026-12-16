import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { formatHijri } from '@/features/calendar/hijri';
import { useHijri } from '@/features/calendar/hooks';
import { useLocationStore } from '@/features/location/store';
import { useI18n } from '@/i18n';
import { formatDateShort } from '@/lib/format';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { Crescent, Icon, MosqueSkyline, Text } from '@/ui';

export const HEADER_SKY_HEIGHT = 300;

/** Sky header: location pill, greeting, Hijri date, crescent and mosque skyline. */
export function HomeHeader({ now }: { now: Date }) {
  const { colors } = useTheme();
  const { t, lang, locale } = useI18n();
  const insets = useSafeAreaInsets();
  const location = useLocationStore((s) => s.location);
  const hijri = useHijri(now);
  const skyHeight = HEADER_SKY_HEIGHT + insets.top;

  return (
    <View style={{ paddingTop: insets.top + spacing.sm }}>
      {/* Background: gradient sky fading into the page, skyline along the bottom. */}
      <View style={[StyleSheet.absoluteFill, { height: skyHeight }]} pointerEvents="none">
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.skyFrom} />
              <Stop offset="0.55" stopColor={colors.skyFrom} stopOpacity={0.82} />
              <Stop offset="1" stopColor={colors.skyTo} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#sky)" />
        </Svg>
        <View style={styles.skyline}>
          <MosqueSkyline color={colors.skyline} height={120} opacity={0.55} />
        </View>
        <View style={[styles.moon, { top: insets.top + 56 }]}>
          <Crescent color="#F4E7C3" size={30} />
        </View>
      </View>

      <View style={styles.topRow}>
        <View style={styles.side} />
        <Pressable
          onPress={() => router.push('/location')}
          style={styles.locationPill}
          accessibilityRole="button"
          accessibilityLabel={`${location?.label ?? t('location.setTitle')}. ${t('home.changeLocation')}`}>
          <Icon name="location-sharp" size={14} rawColor="#FFFFFF" />
          <Text variant="caption" numberOfLines={1} style={styles.pillText}>
            {location?.label ?? t('location.setTitle')}
          </Text>
          <Icon name="chevron-down" size={14} rawColor="#FFFFFF" />
        </Pressable>
        <Pressable
          onPress={() => router.navigate('/profile')}
          style={[styles.side, styles.gear]}
          accessibilityRole="button"
          accessibilityLabel={t('common.settings')}>
          <Icon name="settings-outline" size={22} rawColor="#FFFFFF" />
        </Pressable>
      </View>

      <View style={styles.greeting}>
        <Text variant="title" style={styles.white} accessibilityRole="header">
          {t('home.greeting')}
        </Text>
        <Text style={{ color: 'rgba(255,255,255,0.85)' }}>{t('home.dua')}</Text>
        <Pressable
          onPress={() => router.push('/calendar')}
          style={styles.datePill}
          accessibilityRole="button"
          accessibilityLabel={`${formatHijri(hijri, lang)}, ${formatDateShort(now, locale)}`}>
          <Icon name="calendar-outline" size={14} color="primary" />
          <Text variant="caption" color="primary" style={{ fontWeight: '600' }}>
            {formatHijri(hijri, lang)}
          </Text>
          <Text variant="caption" color="textMuted">
            · {formatDateShort(now, locale)}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skyline: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  moon: { position: 'absolute', right: 28 },
  topRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md },
  side: { width: MIN_TOUCH, height: MIN_TOUCH },
  gear: { alignItems: 'center', justifyContent: 'center' },
  locationPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: MIN_TOUCH - 8,
    marginHorizontal: spacing.sm,
  },
  pillText: { color: '#FFFFFF', fontWeight: '600', flexShrink: 1 },
  greeting: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: 96, gap: spacing.xs },
  white: { color: '#FFFFFF' },
  datePill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    minHeight: 34,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(252,250,244,0.92)',
  },
});
