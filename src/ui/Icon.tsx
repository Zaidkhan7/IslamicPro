import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import { useI18n } from '@/i18n';
import { useTheme, type ThemeColors } from '@/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

const DIRECTIONAL = new Set<IconName>(['chevron-forward', 'chevron-back', 'arrow-forward', 'arrow-back']);

interface Props {
  name: IconName;
  size?: number;
  color?: keyof ThemeColors;
  rawColor?: string;
}

/** Ionicons wrapper; directional icons are mirrored automatically in RTL. */
export function Icon({ name, size = 22, color = 'text', rawColor }: Props) {
  const { colors } = useTheme();
  const { isRTL } = useI18n();
  return (
    <Ionicons
      name={name}
      size={size}
      color={rawColor ?? colors[color]}
      style={isRTL && DIRECTIONAL.has(name) ? { transform: [{ scaleX: -1 }] } : undefined}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
