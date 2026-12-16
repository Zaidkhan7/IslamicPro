import type { ReactNode } from 'react';
import { View } from 'react-native';

import { spacing } from '@/theme';

import { Card } from './Card';
import { Text } from './Text';

interface Props {
  title?: string;
  footer?: string;
  children: ReactNode;
  /** Wrap children in a borderless list card. */
  card?: boolean;
}

/** A titled group of rows, as used in settings screens. */
export function Section({ title, footer, children, card = true }: Props) {
  return (
    <View style={{ gap: spacing.sm }}>
      {title ? (
        <Text variant="label" color="textMuted" style={{ textTransform: 'uppercase', paddingHorizontal: spacing.xs }} accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      {card ? <Card padded={false}>{children}</Card> : children}
      {footer ? (
        <Text variant="caption" color="textMuted" style={{ paddingHorizontal: spacing.xs }}>
          {footer}
        </Text>
      ) : null}
    </View>
  );
}
