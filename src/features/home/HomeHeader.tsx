import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { formatHijri } from '@/features/calendar/hijri';
import { useHijri } from '@/features/calendar/hooks';
import { useLocationStore } from '@/features/location/store';
import { useI18n } from '@/i18n';
import { MIN_TOUCH, palette, radius, spacing, useTheme } from '@/theme';
import { Crescent, Icon, SunsetSkyline, Text } from '@/ui';

const HEADER_SKY_HEIGHT = 300;
const MIST_HEIGHT = 150;

/** Sky header: location pill, greeting, Hijri date, crescent and mosque skyline. */
export function HomeHeader({ now }: { now: Date }) {
  const { colors } = useTheme();
  const { t, lang } = useI18n();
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
              <Stop offset="0.5" stopColor={colors.skyMid} />
              <Stop offset="0.72" stopColor={colors.skyGlow} />
              <Stop offset="1" stopColor={colors.skyTo} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#sky)" />
        </Svg>
        <View style={styles.skyline}>
          <SunsetSkyline color={colors.skyline} glow={palette.gold300} height={132} />
        </View>
        {/* Mist that fades the foot of the skyline into the page. */}
        <Svg width="100%" height={MIST_HEIGHT} style={styles.mist}>
          <Defs>
            <LinearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.skyTo} stopOpacity={0} />
              <Stop offset="0.35" stopColor={colors.skyTo} stopOpacity={1} />
              <Stop offset="1" stopColor={colors.skyTo} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#mist)" />
        </Svg>
        <View style={[styles.moon, { top: insets.top + 56 }]}>
          <Crescent color="#F4E7C3" size={34} />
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
          <Icon name="settings-sharp" size={22} rawColor="#FFFFFF" />
        </Pressable>
      </View>

      <View style={styles.greeting}>
        <Text variant="title" style={styles.white} accessibilityRole="header">
          {t('home.greeting')}
        </Text>
        <Text style={{ color: 'rgba(255,255,255,0.85)' }}>{t('home.dua')}</Text>
        <Pressable
          onPress={() => router.push('/calendar')}
          style={[styles.datePill, { backgroundColor: colors.surface }]}
          accessibilityRole="button"
          accessibilityLabel={`${t('calendar.title')}, ${formatHijri(hijri, lang)}`}>
          <Icon name="calendar" size={15} color="primary" />
          <Text variant="caption" style={{ fontWeight: '600' }}>
            {formatHijri(hijri, lang)}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skyline: { position: 'absolute', left: 0, right: 0, bottom: 96 },
  mist: { position: 'absolute', bottom: 0 },
  moon: { position: 'absolute', right: 72 },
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
  },
});
