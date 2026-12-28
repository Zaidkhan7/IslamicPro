import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * App configuration. Everything environment-specific comes from env vars
 * (see .env.example). Never hardcode keys here.
 */
const APP_NAME = process.env.APP_NAME ?? 'Islamic App';
const BUNDLE_ID = process.env.APP_BUNDLE_ID ?? 'com.example.islamicapp';
const GOOGLE_MAPS_ANDROID_API_KEY = process.env.GOOGLE_MAPS_ANDROID_API_KEY;

/**
 * Adhan sounds for alerts. iOS plays at most 30 s, so it gets the 30 s clips;
 * Android plays the full recordings. A local prebuild includes both.
 */
const ADHAN_IDS = ['makkah', 'makkah_maghrib', 'malmo', 'casablanca', 'aleppo', 'azeez', 'istanbul'];
const BUILD_PLATFORM = process.env.EAS_BUILD_PLATFORM;
const ADHAN_SOUNDS = [
  ...(BUILD_PLATFORM === 'android' ? [] : ADHAN_IDS.map((id) => `./assets/sounds/adhan_${id}.wav`)),
  ...(BUILD_PLATFORM === 'ios' ? [] : ADHAN_IDS.map((id) => `./assets/adhan/${id}.mp3`)),
];

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: APP_NAME,
  slug: 'islamic-app',
  owner: 'islamicpro',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'islamicapp',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: BUNDLE_ID,
    supportsTablet: true,
    icon: './assets/expo.icon',
    infoPlist: {
      UIBackgroundModes: ['audio'],
    },
  },
  android: {
    package: BUNDLE_ID,
    adaptiveIcon: {
      backgroundColor: '#0B3B2E',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    // Exact alarms keep adhan notifications on time on Android 12+.
    permissions: ['SCHEDULE_EXACT_ALARM', 'VIBRATE'],
    predictiveBackGestureEnabled: false,
    ...(GOOGLE_MAPS_ANDROID_API_KEY
      ? { config: { googleMaps: { apiKey: GOOGLE_MAPS_ANDROID_API_KEY } } }
      : {}),
  },
  web: {
    output: 'single',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    [
      'expo-build-properties',
      {
        android: {
          // Phones only; x86 is for emulators and adds about 100 MB.
          buildArchs: ['armeabi-v7a', 'arm64-v8a'],
          // SDK 58 shrinks release code with R8 by default. That removed the constructor of
          // WorkManager's database, so the app crashed before it started. Libraries such as Skia
          // ship no R8 rules either: test a release build on a phone before turning this back on.
          enableMinifyInReleaseBuilds: false,
          enableShrinkResourcesInReleaseBuilds: false,
          extraProguardRules: [
            '-keep class * extends androidx.room.RoomDatabase { <init>(); }',
            '-keep class * extends androidx.work.InputMerger { <init>(); }',
          ].join('\n'),
        },
      },
    ],
    [
      'expo-splash-screen',
      {
        backgroundColor: '#0B3B2E',
        image: './assets/images/splash-icon.png',
        imageWidth: 76,
      },
    ],
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'Your location is used on this device to calculate prayer times and the Qibla direction. It is not uploaded.',
      },
    ],
    [
      'expo-notifications',
      {
        color: '#11634B',
        sounds: ADHAN_SOUNDS,
      },
    ],
    [
      'expo-camera',
      {
        cameraPermission: 'The camera is used only for the AR Qibla view. Nothing is recorded.',
        microphonePermission: false,
        recordAudioAndroid: false,
      },
    ],
    'expo-sqlite',
    'expo-secure-store',
    // Recording is enabled later for the Phase 3 tajweed feedback feature.
    ['expo-audio', { microphonePermission: false, recordAudioAndroid: false }],
    ['expo-localization', { supportsRTL: true }],
    'expo-sharing',
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
    eas: { projectId: 'ab4bc50f-d7e0-4055-a06e-a1428e5f42c9' },
  },
});
