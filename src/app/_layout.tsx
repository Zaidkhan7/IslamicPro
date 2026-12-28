import { Amiri_400Regular, Amiri_700Bold, useFonts } from '@expo-google-fonts/amiri';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, LocaleProvider, Stack, ThemeProvider, type Theme } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { I18nManager, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppEffects } from '@/features/app/AppEffects';
import { AdhanBar } from '@/features/notifications/AdhanBar';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});
// Layout direction is applied per-tree via `direction` below, so the app can
// switch between Arabic and LTR languages without a restart.
I18nManager.allowRTL(true);

export { ErrorBoundary } from 'expo-router';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Amiri_400Regular,
    Amiri_700Bold,
    IndopakNastaleeq: require('../../assets/fonts/IndopakNastaleeq.ttf'),
  });
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 5 * 60_000, retry: 2, networkMode: 'offlineFirst' },
        },
      }),
  );

  const ready = fontsLoaded || !!fontError;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);
  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AppShell />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

function AppShell() {
  const { colors, isDark } = useTheme();
  const { isRTL, t } = useI18n();

  const navTheme = useMemo<Theme>(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
      },
    };
  }, [isDark, colors]);

  return (
    <LocaleProvider direction={isRTL ? 'rtl' : 'ltr'}>
      <ThemeProvider value={navTheme}>
        <View style={{ flex: 1, direction: isRTL ? 'rtl' : 'ltr', backgroundColor: colors.background }}>
          <StatusBar style={isDark ? 'light' : 'dark'} />
          <AppEffects />
          <Stack
            screenOptions={{
              headerTintColor: colors.primary,
              headerStyle: { backgroundColor: colors.background },
              headerTitleStyle: { color: colors.text },
              headerShadowVisible: false,
              headerBackButtonDisplayMode: 'minimal',
              contentStyle: { backgroundColor: colors.background },
            }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="quran/[kind]/[id]" options={{ title: t('quran.title') }} />
            <Stack.Screen name="quran/search" options={{ title: t('quranSearch.title') }} />
            <Stack.Screen name="quran/translations" options={{ title: t('translations.title') }} />
            <Stack.Screen name="ask" options={{ title: t('ask.title') }} />
            <Stack.Screen name="qibla" options={{ title: t('qibla.title') }} />
            <Stack.Screen name="tasbih" options={{ title: t('tasbih.title') }} />
            <Stack.Screen name="calendar" options={{ title: t('calendar.title') }} />
            <Stack.Screen name="adhkar/index" options={{ title: t('adhkar.title') }} />
            <Stack.Screen name="adhkar/[id]" options={{ title: t('adhkar.title') }} />
            <Stack.Screen name="hajj/index" options={{ title: t('hajj.title') }} />
            <Stack.Screen name="hajj/[guide]/index" options={{ title: t('hajj.title') }} />
            <Stack.Screen name="hajj/[guide]/[step]" options={{ title: t('hajj.title') }} />
            <Stack.Screen name="location" options={{ title: t('location.title'), presentation: 'modal' }} />
            <Stack.Screen name="settings/prayer" options={{ title: t('prayerSettings.title') }} />
            <Stack.Screen name="settings/notifications" options={{ title: t('notifications.title') }} />
            <Stack.Screen name="about" options={{ title: t('about.title') }} />
            <Stack.Screen name="tracker" options={{ title: t('tracker.title') }} />
            <Stack.Screen name="ramadan" options={{ title: t('ramadan.title') }} />
            <Stack.Screen name="zakat" options={{ title: t('zakat.title') }} />
            <Stack.Screen name="finder/mosques" options={{ title: t('finder.mosquesTitle') }} />
            <Stack.Screen name="finder/halal" options={{ title: t('finder.halalTitle') }} />
          </Stack>
          <AdhanBar />
        </View>
      </ThemeProvider>
    </LocaleProvider>
  );
}
