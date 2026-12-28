import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AskCard } from '@/features/ask/components/AskCard';
import { HomeHeader } from '@/features/home/HomeHeader';
import { QuickActions } from '@/features/home/QuickActions';
import { VerseOfTheDay } from '@/features/home/VerseOfTheDay';
import { LocationPrompt } from '@/features/location/components/LocationPrompt';
import { useLocationStore } from '@/features/location/store';
import { AdhanPermissionCard } from '@/features/notifications/AdhanPermissionCard';
import { NextPrayerCard } from '@/features/prayer/components/NextPrayerCard';
import { PrayerStrip } from '@/features/prayer/components/PrayerStrip';
import { useActivePrayer, useDaySchedule, usePrayerWindow } from '@/features/prayer/hooks';
import { RamadanCard } from '@/features/ramadan/RamadanCard';
import { useNow } from '@/hooks/useNow';
import { spacing, useTheme } from '@/theme';

const MAX_WIDTH = 720;

export default function HomeScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const now = useNow();
  const location = useLocationStore((s) => s.location);
  const window = usePrayerWindow(now);
  const active = useActivePrayer(now);
  const schedule = useDaySchedule(now);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: insets.bottom + 110 }}
      showsVerticalScrollIndicator={false}>
      <HomeHeader now={now} />

      {/* Content overlaps the bottom of the sky, as in the design. */}
      <View style={styles.content}>
        {window && location ? <NextPrayerCard window={window} active={active} now={now} /> : <LocationPrompt />}

        {schedule && window ? <PrayerStrip schedule={schedule} next={window.next.name} current={active?.name ?? null} /> : null}

        {location ? <AdhanPermissionCard /> : null}

        {location ? <RamadanCard now={now} /> : null}

        <QuickActions />

        <AskCard />

        <VerseOfTheDay date={now} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    marginTop: -80,
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
  },
});
