import * as Location from 'expo-location';
import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

export interface HeadingState {
  /** Degrees clockwise from true North (falls back to magnetic). null = no reading yet. */
  heading: number | null;
  /** True when the platform reports low accuracy (calibration advised). */
  lowAccuracy: boolean;
  status: 'loading' | 'ok' | 'unavailable';
}

/** Device compass heading. Only runs while the screen is focused. */
export function useHeading(): HeadingState {
  const focused = useIsFocused();
  const [state, setState] = useState<HeadingState>({
    heading: null,
    lowAccuracy: false,
    status: Platform.OS === 'web' ? 'unavailable' : 'loading',
  });

  useEffect(() => {
    if (!focused || Platform.OS === 'web') return;
    let sub: Location.LocationSubscription | null = null;
    let cancelled = false;
    let gotReading = false;

    // If no reading arrives the device likely lacks a magnetometer.
    const timeout = setTimeout(() => {
      if (!gotReading && !cancelled) setState((s) => ({ ...s, status: 'unavailable' }));
    }, 4000);

    (async () => {
      try {
        // Permission gives true North (trueHeading); without it only magnetic heading is available.
        await Location.requestForegroundPermissionsAsync().catch(() => null);
        sub = await Location.watchHeadingAsync(
          (h) => {
            gotReading = true;
            const heading = h.trueHeading >= 0 ? h.trueHeading : h.magHeading;
            // Android reports accuracy as 0 (unreliable) … 3 (high).
            const lowAccuracy = Platform.OS === 'android' ? h.accuracy < 2 : h.accuracy < 0;
            setState({ heading, lowAccuracy, status: 'ok' });
          },
          () => setState((s) => ({ ...s, status: 'unavailable' })),
        );
        if (cancelled) sub.remove();
      } catch {
        if (!cancelled) setState((s) => ({ ...s, status: 'unavailable' }));
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      sub?.remove();
    };
  }, [focused]);

  return state;
}
