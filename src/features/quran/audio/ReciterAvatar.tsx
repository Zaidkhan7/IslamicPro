import { Image, StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';
import { Text } from '@/ui';

import { RECITER_PHOTOS } from './photos';
import type { Reciter } from './reciters';

/** Round photo of a reciter, or an initial where there is no free photo. The name is always beside it. */
export function ReciterAvatar({ reciter, size = 48 }: { reciter: Reciter; size?: number }) {
  const { colors } = useTheme();
  const { isRTL } = useI18n();
  const round = { width: size, height: size, borderRadius: size / 2 };

  if (reciter.photo) {
    return (
      <Image
        source={RECITER_PHOTOS[reciter.photo].image}
        style={[round, { backgroundColor: colors.primaryMuted }]}
        accessible={false}
      />
    );
  }
  return (
    <View style={[styles.initial, round, { backgroundColor: colors.primaryMuted }]} accessible={false} importantForAccessibility="no-hide-descendants">
      <Text color="primary" allowFontScaling={false} style={{ fontSize: size * 0.42, lineHeight: size * 0.6, fontWeight: '700' }}>
        {(isRTL ? reciter.arabic : reciter.name).charAt(0)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  initial: { alignItems: 'center', justifyContent: 'center' },
});
