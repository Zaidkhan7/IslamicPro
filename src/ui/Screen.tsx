import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing, useTheme } from '@/theme';

import { Text } from './Text';

const MAX_WIDTH = 720;

interface Props extends Pick<ScrollViewProps, 'refreshControl'> {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  headerRight?: ReactNode;
  /** Set false for screens that manage their own scrolling. */
  scroll?: boolean;
  /** Add top safe-area padding (tab screens without a native header). */
  edgeTop?: boolean;
  contentStyle?: ViewStyle;
}

/** Standard screen container: background, safe area, max width for tablets. */
export function Screen({ children, title, subtitle, headerRight, scroll = true, edgeTop = true, contentStyle, refreshControl }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const header = title ? (
    <View style={styles.header}>
      <View style={{ flex: 1 }}>
        <Text variant="title" accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" color="textMuted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {headerRight}
    </View>
  ) : null;

  const padding: ViewStyle = {
    paddingTop: (edgeTop ? insets.top : 0) + spacing.lg,
    paddingBottom: insets.bottom + 110,
    paddingHorizontal: spacing.lg,
  };

  if (!scroll) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <View style={[styles.flex, styles.center, padding, contentStyle]}>
          {header}
          {children}
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.flex, { backgroundColor: colors.background }]}
      contentContainerStyle={[padding, styles.center, contentStyle]}
      refreshControl={refreshControl}
      showsVerticalScrollIndicator={false}>
      <View style={styles.inner}>
        {header}
        {children}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { width: '100%', alignSelf: 'center' },
  inner: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', gap: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.xs },
});
