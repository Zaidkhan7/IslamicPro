import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import { refreshLocationIfStale } from '@/features/location/service';
import { useLocationStore } from '@/features/location/store';
import { armAdhanTimer, disarmAdhanTimer } from '@/features/notifications/adhanTimer';
import { configureNotificationHandler, handleNotificationTap, syncPrayerNotifications } from '@/features/notifications/scheduler';
import { useNotificationSettings } from '@/features/notifications/store';
import { usePrayerSettings } from '@/features/prayer/store';
import { useSettings } from '@/features/settings/store';
import { useTracker } from '@/features/tracker/store';

/**
 * App-wide side effects with no UI:
 *  - keeps scheduled prayer notifications in sync with settings and location
 *  - refreshes a stale GPS location when the app returns to the foreground
 *  - plays the adhan when a prayer begins while the app is open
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
        armAdhanTimer();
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

    const handled = new Set<string>();
    const onTap = (response: Notifications.NotificationResponse) => {
      const key = `${response.notification.request.identifier}@${response.notification.date}`;
      if (handled.has(key)) return;
      handled.add(key);
      Notifications.clearLastNotificationResponse();
      handleNotificationTap(response, (url) => router.navigate(url));
    };
    const tapSub = Notifications.addNotificationResponseReceivedListener(onTap);
    // The tap that launched the app came before the listener.
    const launchTap = Notifications.getLastNotificationResponse();
    if (launchTap) onTap(launchTap);

    return () => {
      clearTimeout(timer);
      disarmAdhanTimer();
      appState.remove();
      unsubs.forEach((u) => u());
      tapSub.remove();
    };
  }, []);

  return null;
}
