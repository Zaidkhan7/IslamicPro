import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { haptics } from '@/lib/haptics';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';

interface Props {
  title: string;
  subtitle?: string;
  value?: string;
  icon?: IconName;
  /** Shown before the title, e.g. a photo. */
  left?: ReactNode;
  right?: ReactNode;
  onPress?: () => void;
  selected?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
}

export function ListRow({ title, subtitle, value, icon, left, right, onPress, selected, disabled, accessibilityHint }: Props) {
  const { colors } = useTheme();
  const content = (
    <>
      {icon ? (
        <View style={[styles.iconWrap, { backgroundColor: colors.primaryMuted }]}>
          <Icon name={icon} size={19} color="primary" />
        </View>
      ) : null}
      {left}
      <View style={styles.texts}>
        <Text variant="body">{title}</Text>
        {subtitle ? (
          <Text variant="caption" color="textMuted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text variant="caption" color="textMuted" style={styles.value} numberOfLines={1}>
          {value}
        </Text>
      ) : null}
      {right}
      {selected ? <Icon name="checkmark-circle" color="primary" /> : null}
      {onPress && !right && selected === undefined ? <Icon name="chevron-forward" size={18} color="textMuted" /> : null}
    </>
  );

  if (!onPress) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable
      onPress={() => {
        haptics.select();
        onPress();
      }}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfacePressed }, disabled && { opacity: 0.5 }]}>
      {content}
    </Pressable>
  );
}

export function Divider() {
  const { colors } = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginStart: spacing.lg }} />;
}

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_TOUCH + 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  iconWrap: { width: 34, height: 34, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  texts: { flex: 1, gap: 2 },
  value: { maxWidth: '45%' },
});
