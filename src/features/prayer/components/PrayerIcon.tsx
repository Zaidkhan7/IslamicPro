import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';

import type { PrayerName } from '../engine';

type MciName = ComponentProps<typeof MaterialCommunityIcons>['name'];

const ICONS: Record<PrayerName, MciName> = {
  fajr: 'mosque',
  sunrise: 'weather-sunset-up',
  dhuhr: 'weather-sunny',
  asr: 'weather-partly-cloudy',
  maghrib: 'weather-sunset',
  isha: 'moon-waning-crescent',
};

/** Prayer-specific icon. Sun-related prayers are tinted gold. */
export function PrayerIcon({ name, size = 22, color, gold }: { name: PrayerName; size?: number; color: string; gold: string }) {
  const sunny = name === 'sunrise' || name === 'dhuhr' || name === 'asr';
  return (
    <MaterialCommunityIcons
      name={ICONS[name]}
      size={size}
      color={sunny ? gold : color}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
