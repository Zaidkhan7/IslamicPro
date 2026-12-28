import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';
import { spacing, useTheme } from '@/theme';
import { Card, Icon, TasbihIcon, Text } from '@/ui';

interface Action {
  label: string;
  icon: ReactNode;
  href: Href;
}

/** Square shortcut tiles to the most used features. */
export function QuickActions() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const actions: Action[] = [
    { label: t('home.qibla'), icon: <Icon name="navigate" size={30} color="primary" />, href: '/qibla' },
    { label: t('home.quran'), icon: <Icon name="book" size={30} color="primary" />, href: '/quran' },
    { label: t('home.tasbih'), icon: <TasbihIcon size={32} color={colors.primary} />, href: '/tasbih' },
  ];

  return (
    <View style={styles.row}>
      {actions.map((a) => (
        <Card key={a.label} onPress={() => router.navigate(a.href)} accessibilityLabel={a.label} tone="alt" style={styles.tile}>
          {a.icon}
          <Text variant="bodyStrong" numberOfLines={1}>
            {a.label}
          </Text>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  tile: { flex: 1, aspectRatio: 1, maxHeight: 120, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
});
