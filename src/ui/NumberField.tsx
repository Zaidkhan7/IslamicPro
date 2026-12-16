import { StyleSheet, TextInput, View } from 'react-native';

import { useI18n } from '@/i18n';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';

import { Text } from './Text';

interface Props {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  suffix?: string;
  placeholder?: string;
}

/** Labelled numeric input row. Keeps the raw text; parse with your domain parser. */
export function NumberField({ label, value, onChangeText, suffix, placeholder = '0' }: Props) {
  const { colors } = useTheme();
  const { isRTL } = useI18n();
  return (
    <View style={styles.row}>
      <Text style={{ flex: 1 }}>{label}</Text>
      <View style={[styles.inputWrap, { backgroundColor: colors.surfaceAlt }]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          keyboardType="decimal-pad"
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={label}
          style={[styles.input, { color: colors.text, textAlign: isRTL ? 'left' : 'right' }]}
          maxLength={16}
        />
        {suffix ? (
          <Text variant="caption" color="textMuted">
            {suffix}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: MIN_TOUCH - 4,
    minWidth: 130,
    maxWidth: '50%',
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  input: { flex: 1, fontSize: 16, paddingVertical: spacing.sm, fontVariant: ['tabular-nums'] },
});
