import { Pressable, StyleSheet, View } from 'react-native';

import { haptics } from '@/lib/haptics';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { ArabicText, Icon, Text } from '@/ui';

interface Props {
  number: number;
  title: string;
  subtitle: string;
  arabic?: string;
  onPress: () => void;
}

/** One surah or para in the Quran index. */
export function SectionRow({ number, title, subtitle, arabic, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => {
        haptics.select();
        onPress();
      }}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { backgroundColor: colors.surfacePressed }]}>
      <View style={styles.number}>
        <Text variant="caption" color="textMuted" tabular style={{ fontWeight: '600' }}>
          {number}
        </Text>
      </View>
      <View style={styles.texts}>
        <Text variant="bodyStrong">{title}</Text>
        <Text variant="caption" color="textMuted">
          {subtitle}
        </Text>
      </View>
      {arabic ? (
        <ArabicText size={20} style={styles.arabic}>
          {arabic}
        </ArabicText>
      ) : null}
      <View style={[styles.open, { backgroundColor: colors.primaryMuted }]}>
        <Icon name="chevron-forward" size={18} color="primary" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_TOUCH + 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginBottom: spacing.xs,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  number: { minWidth: 24, alignItems: 'center' },
  open: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  texts: { flex: 1, gap: 2 },
  arabic: { flexShrink: 1 },
});
