import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { useSettings } from '@/features/settings/store';

const enabled = () => Platform.OS !== 'web' && useSettings.getState().hapticsEnabled;

/** Haptics respect the user's setting and never throw. */
export const haptics = {
  tap: () => {
    if (enabled()) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  },
  select: () => {
    if (enabled()) Haptics.selectionAsync().catch(() => {});
  },
  success: () => {
    if (enabled()) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  },
  warning: () => {
    if (enabled()) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  },
};
