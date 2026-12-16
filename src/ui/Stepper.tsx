import { Pressable, StyleSheet, View } from 'react-native';

import { haptics } from '@/lib/haptics';
import { MIN_TOUCH, radius, useTheme } from '@/theme';

import { Icon } from './Icon';
import { Text } from './Text';

interface Props {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  format?: (v: number) => string;
  accessibilityLabel: string;
}

export function Stepper({ value, onChange, min, max, step = 1, format = String, accessibilityLabel }: Props) {
  const { colors } = useTheme();
  const change = (delta: number) => {
    const next = Math.min(max, Math.max(min, Math.round((value + delta) * 100) / 100));
    if (next !== value) {
      haptics.select();
      onChange(next);
    }
  };
  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: format(value) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => change(e.nativeEvent.actionName === 'increment' ? step : -step)}>
      <Pressable onPress={() => change(-step)} style={[styles.btn, { backgroundColor: colors.surfaceAlt }]} hitSlop={4}>
        <Icon name="remove" size={18} />
      </Pressable>
      <Text variant="bodyStrong" tabular style={styles.value} align="center">
        {format(value)}
      </Text>
      <Pressable onPress={() => change(step)} style={[styles.btn, { backgroundColor: colors.surfaceAlt }]} hitSlop={4}>
        <Icon name="add" size={18} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  btn: { width: MIN_TOUCH - 10, height: MIN_TOUCH - 10, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  value: { minWidth: 52 },
});
