import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { haptics } from '@/lib/haptics';
import { radius, spacing, useTheme } from '@/theme';

interface Props {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
  tone?: 'default' | 'alt' | 'primary' | 'accent';
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export function Card({ children, onPress, style, padded = true, tone = 'default', accessibilityLabel, accessibilityHint }: Props) {
  const { colors, isDark } = useTheme();
  const bg = {
    default: colors.surface,
    alt: colors.surfaceAlt,
    primary: colors.primaryMuted,
    accent: colors.accentMuted,
  }[tone];

  const base: ViewStyle = {
    backgroundColor: bg,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: padded ? spacing.lg : 0,
    overflow: 'hidden',
    ...(isDark ? null : styles.shadow),
  };

  if (!onPress) return <View style={[base, style]}>{children}</View>;

  return (
    <Pressable
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [base, pressed && { backgroundColor: colors.surfacePressed, transform: [{ scale: 0.985 }] }, style]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shadow: {
    shadowColor: '#0B3B2E',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
});
