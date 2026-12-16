import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TABS: { name: string; key: 'home' | 'quran' | 'prayer' | 'discover' | 'profile'; icon: IconName; iconActive: IconName }[] = [
  { name: 'index', key: 'home', icon: 'home-outline', iconActive: 'home' },
  { name: 'quran', key: 'quran', icon: 'book-outline', iconActive: 'book' },
  { name: 'prayer', key: 'prayer', icon: 'time-outline', iconActive: 'time' },
  { name: 'discover', key: 'discover', icon: 'compass-outline', iconActive: 'compass' },
  { name: 'profile', key: 'profile', icon: 'person-circle-outline', iconActive: 'person-circle' },
];

export default function TabLayout() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          height: 62 + insets.bottom,
          paddingTop: 6,
          paddingBottom: Math.max(insets.bottom, 8),
          ...Platform.select({ android: { elevation: 12 }, default: {} }),
        },
      }}>
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: t(`tabs.${tab.key}`),
            tabBarIcon: ({ color, focused, size }) =>
              tab.key === 'prayer' ? (
                <MaterialCommunityIcons name={focused ? 'mosque' : 'mosque-outline'} color={String(color)} size={size} />
              ) : (
                <Ionicons name={focused ? tab.iconActive : tab.icon} color={String(color)} size={size} />
              ),
          }}
        />
      ))}
    </Tabs>
  );
}
