import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import { refreshLocationIfStale } from '@/features/location/service';
import { useLocationStore } from '@/features/location/store';
import { configureNotificationHandler, syncPrayerNotifications } from '@/features/notifications/scheduler';
import { useNotificationSettings } from '@/features/notifications/store';
import { usePrayerSettings } from '@/features/prayer/store';
import { useSettings } from '@/features/settings/store';
import { useTracker } from '@/features/tracker/store';

/**
 * App-wide side effects with no UI:
 *  - keeps scheduled prayer notifications in sync with settings and location
 *  - refreshes a stale GPS location when the app returns to the foreground
 *  - routes notification taps
 */
export function AppEffects() {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    configureNotificationHandler();

    let timer: ReturnType<typeof setTimeout> | undefined;
    const scheduleSync = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        syncPrayerNotifications().catch((e) => console.warn('[notifications] sync failed', e));
      }, 600);
    };

    const onActive = async () => {
      await refreshLocationIfStale().catch(() => {});
      scheduleSync();
    };
    void onActive();

    const appState = AppState.addEventListener('change', (s) => {
      if (s === 'active') void onActive();
    });
    const unsubs = [
      useLocationStore.subscribe(scheduleSync),
      usePrayerSettings.subscribe(scheduleSync),
      useNotificationSettings.subscribe(scheduleSync),
      useTracker.subscribe((s, prev) => {
        if (s.nudgeEnabled !== prev.nudgeEnabled) scheduleSync();
      }),
      useSettings.subscribe((s, prev) => {
        if (s.language !== prev.language) scheduleSync();
      }),
    ];

    const tapSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const url = response.notification.request.content.data?.url;
      if (url === '/prayer') router.navigate('/prayer');
      else if (url === '/tracker') router.navigate('/tracker');
    });

    return () => {
      clearTimeout(timer);
      appState.remove();
      unsubs.forEach((u) => u());
      tapSub.remove();
    };
  }, []);

  return null;
}
