import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { View } from 'react-native';

import { ArabicReader } from '@/features/quran/components/ArabicReader';
import { AyahReader } from '@/features/quran/components/AyahReader';
import { useMushafText } from '@/features/quran/hooks';
import { getSectionRange, SURAHS } from '@/features/quran/quran';
import { useQuranSettings } from '@/features/quran/store';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';
import { ErrorState, LoadingState, MessageState } from '@/ui';

/**
 * Reads one surah or para: /quran/surah/2?translation=1 or /quran/para/30.
 * `at` opens at an ayah index; `peek` leaves "Continue Reading" unchanged.
 */
export default function QuranReaderScreen() {
  const { kind, id, translation, at, peek } = useLocalSearchParams<{ kind: string; id: string; translation?: string; at?: string; peek?: string }>();
  const { t, isRTL } = useI18n();
  const { colors } = useTheme();
  const arabic = useMushafText();
  const number = Number(id);
  const range = useMemo(() => (kind === 'surah' || kind === 'para' ? getSectionRange(kind, number) : null), [kind, number]);

  const withTranslation = translation === '1';
  const setLastRead = useQuranSettings((s) => s.setLastRead);
  const onPosition = useCallback(
    (index: number) => {
      if (peek === '1' || (kind !== 'surah' && kind !== 'para')) return;
      setLastRead({ kind, number, index, withTranslation });
    },
    [kind, number, peek, setLastRead, withTranslation],
  );

  if (!range) return <MessageState icon="alert-circle-outline" title={t('common.error')} />;

  const requested = at ? Number(at) : range.start;
  const initialIndex = requested >= range.start && requested < range.end ? requested : range.start;
  const reader = { range, initialIndex, onPosition };
  const surah = SURAHS[number - 1];
  const title = kind === 'para' ? t('quran.paraNumber', { number }) : isRTL ? surah.arabic : surah.name;

  // The meaning opens on top, so going back returns to the same page.
  const onMeaning = (index: number) =>
    router.push({ pathname: '/quran/[kind]/[id]', params: { kind, id, translation: '1', at: String(index), peek: '1' } });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Swiping right turns the page, so it must not also leave the screen. */}
      <Stack.Screen options={{ title, gestureEnabled: withTranslation }} />
      {arabic.data ? (
        withTranslation ? (
          <AyahReader key={`${kind}-${id}`} {...reader} arabic={arabic.data} />
        ) : (
          <ArabicReader key={`${kind}-${id}`} {...reader} arabic={arabic.data} onMeaning={onMeaning} />
        )
      ) : arabic.isError ? (
        <ErrorState onRetry={() => arabic.refetch()} />
      ) : (
        <LoadingState />
      )}
    </View>
  );
}
