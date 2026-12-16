import * as Notifications from 'expo-notifications';
import { AndroidImportance, AndroidNotificationVisibility } from 'expo-notifications';
import { Platform } from 'react-native';

import { useLocationStore } from '@/features/location/store';
import { selectPrayerSettings, usePrayerSettings } from '@/features/prayer/store';
import { useSettings } from '@/features/settings/store';
import { useTracker } from '@/features/tracker/store';
import { createT, resolveLanguage } from '@/i18n';

import { CHANNELS, planNotifications } from './planner';
import { MUEZZINS } from './sounds';
import { useNotificationSettings } from './store';

const ID_PREFIX = 'prayer:';
let handlerConfigured = false;
let channelsReady: Promise<void> | null = null;

/** Show prayer alerts even while the app is in the foreground. */
export function configureNotificationHandler() {
  if (handlerConfigured || Platform.OS === 'web') return;
  handlerConfigured = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

function ensureChannels(): Promise<void> {
  if (Platform.OS !== 'android') return Promise.resolve();
  channelsReady ??= (async () => {
    const t = createT(resolveLanguage(useSettings.getState().language));
    await Promise.all([
      Notifications.setNotificationChannelAsync(CHANNELS.sound, {
        name: `${t('notifications.title')} · ${t('notifications.mode.sound')}`,
        importance: AndroidImportance.HIGH,
        sound: 'default',
        lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
      }),
      Notifications.setNotificationChannelAsync(CHANNELS.vibrate, {
        name: `${t('notifications.title')} · ${t('notifications.mode.vibrate')}`,
        importance: AndroidImportance.HIGH,
        sound: null,
        enableVibrate: true,
        vibrationPattern: [0, 400, 250, 400],
      }),
      Notifications.setNotificationChannelAsync(CHANNELS.silent, {
        name: `${t('notifications.title')} · ${t('notifications.mode.silent')}`,
        importance: AndroidImportance.DEFAULT,
        sound: null,
        enableVibrate: false,
      }),
      Notifications.setNotificationChannelAsync(CHANNELS.reminder, {
        name: t('notifications.reminder'),
        importance: AndroidImportance.DEFAULT,
        sound: 'default',
      }),
      ...MUEZZINS.map((m) =>
        Notifications.setNotificationChannelAsync(`${CHANNELS.adhanPrefix}${m.id}`, {
          name: `${t('notifications.mode.adhan')} · ${m.name}`,
          importance: AndroidImportance.MAX,
          sound: m.file,
          lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
        }),
      ),
    ]);
  })().catch((e) => {
    channelsReady = null;
    throw e;
  });
  return channelsReady;
}

export type PermissionState = 'granted' | 'denied' | 'undetermined';

export async function getPermissionState(): Promise<PermissionState> {
  if (Platform.OS === 'web') return 'denied';
  const { status } = await Notifications.getPermissionsAsync();
  return status;
}

export async function requestPermission(): Promise<PermissionState> {
  if (Platform.OS === 'web') return 'denied';
  await ensureChannels(); // Android 13+ shows the prompt only once a channel exists.
  const { status } = await Notifications.requestPermissionsAsync();
  return status;
}

/** Android 12+: whether exact alarms are allowed (always true elsewhere). */
export async function hasExactAlarmPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    return (await Notifications.getExactAlarmPermissionsAsync()).granted;
  } catch {
    return true;
  }
}

export async function requestExactAlarmPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  return (await Notifications.requestExactAlarmPermissionsAsync()).granted;
}

export interface SyncResult {
  scheduled: number;
  reason?: 'no-permission' | 'no-location' | 'unsupported';
}

let inFlight: Promise<SyncResult> | null = null;
let queued = false;

/**
 * Re-plan and schedule all prayer notifications. Calls are serialised so rapid
 * setting changes can't interleave cancel/schedule passes.
 */
export function syncPrayerNotifications(): Promise<SyncResult> {
  if (inFlight) {
    queued = true;
    return inFlight;
  }
  inFlight = runSync().finally(() => {
    inFlight = null;
    if (queued) {
      queued = false;
      void syncPrayerNotifications();
    }
  });
  return inFlight;
}

async function runSync(): Promise<SyncResult> {
  if (Platform.OS === 'web') return { scheduled: 0, reason: 'unsupported' };
  const location = useLocationStore.getState().location;
  if (!location) return { scheduled: 0, reason: 'no-location' };
  if ((await getPermissionState()) !== 'granted') return { scheduled: 0, reason: 'no-permission' };

  await ensureChannels();
  const { alerts, muezzin } = useNotificationSettings.getState();
  const t = createT(resolveLanguage(useSettings.getState().language));

  const plan = planNotifications({
    coords: location,
    prayerSettings: selectPrayerSettings(usePrayerSettings.getState()),
    alerts,
    muezzin,
    now: new Date(),
    trackerNudge: useTracker.getState().nudgeEnabled,
  });

  // Cancel only our own notifications, leaving any others intact.
  const existing = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    existing
      .filter((n) => n.identifier.startsWith(ID_PREFIX))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );

  for (const item of plan) {
    const prayerName = t(`prayers.${item.prayer}`);
    const isNudge = item.kind === 'nudge';
    await Notifications.scheduleNotificationAsync({
      identifier: item.id,
      content: {
        title: isNudge ? t('tracker.title') : prayerName,
        body: isNudge
          ? t('tracker.nudgeBody')
          : item.kind === 'adhan'
            ? t('notifications.adhanBody', { prayer: prayerName })
            : t('notifications.reminderBody', { prayer: prayerName, minutes: item.minutesBefore }),
        sound: item.sound,
        data: { type: 'prayer', prayer: item.prayer, kind: item.kind, url: isNudge ? '/tracker' : '/prayer' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: item.fireAt,
        channelId: item.channelId,
      },
    });
  }
  return { scheduled: plan.length };
}

export async function sendTestNotification(): Promise<void> {
  await ensureChannels();
  const t = createT(resolveLanguage(useSettings.getState().language));
  await Notifications.scheduleNotificationAsync({
    content: { title: t('notifications.title'), body: t('notifications.testBody'), sound: 'default' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 2, channelId: CHANNELS.sound },
  });
}
