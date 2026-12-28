import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '@/i18n';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { Icon, Text } from '@/ui';

import { stopAdhan, useAdhanPlayback } from './adhanPlayer';
import { findMuezzin } from './sounds';

/** While an adhan plays anywhere in the app, a bar at the top offers to stop it. */
export function AdhanBar() {
  const playing = useAdhanPlayback((s) => s.playing);
  const { t, isRTL } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const muezzin = playing ? findMuezzin(playing) : undefined;
  if (!muezzin) return null;

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { top: insets.top + spacing.xs }]}>
      <Pressable
        onPress={stopAdhan}
        accessibilityRole="button"
        accessibilityLabel={t('notifications.stopAdhan')}
        style={({ pressed }) => [styles.bar, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}>
        <Icon name="volume-high" size={18} rawColor={colors.onPrimary} />
        <Text variant="caption" numberOfLines={1} style={[styles.name, { color: colors.onPrimary }]}>
          {isRTL ? muezzin.arabic : muezzin.name}
        </Text>
        <Icon name="stop-circle" size={22} rawColor={colors.onPrimary} />
        <Text variant="caption" style={{ color: colors.onPrimary, fontWeight: '700' }}>
          {t('notifications.stop')}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 10 },
  bar: {
    minHeight: MIN_TOUCH - 4,
    maxWidth: 420,
    marginHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
  },
  name: { flexShrink: 1, fontWeight: '600' },
});
