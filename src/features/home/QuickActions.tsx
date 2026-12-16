import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router, type Href } from 'expo-router';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';
import { spacing, useTheme } from '@/theme';
import { Card, Text } from '@/ui';

interface Action {
  label: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
  href: Href;
}

/** Square shortcut tiles (Qibla and Tasbih first: the most frequent daily actions). */
export function QuickActions() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const actions: Action[] = [
    { label: t('home.qibla'), icon: 'compass-outline', href: '/qibla' },
    { label: t('home.tasbih'), icon: 'circle-multiple-outline', href: '/tasbih' },
    { label: t('home.adhkar'), icon: 'hands-pray', href: '/adhkar' },
  ];

  return (
    <View style={styles.row}>
      {actions.map((a) => (
        <Card key={a.label} onPress={() => router.push(a.href)} accessibilityLabel={a.label} style={styles.tile}>
          <MaterialCommunityIcons name={a.icon} size={30} color={colors.primary} />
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
