import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/**
 * Current time, ticking every `intervalMs` (aligned to the wall-clock second).
 * Pauses while the screen is unfocused or the app is backgrounded.
 */
export function useNow(intervalMs = 1000): Date {
  const [now, setNow] = useState(() => new Date());
  const focused = useIsFocused();

  useEffect(() => {
    if (!focused) return;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      setNow(new Date());
      timer = setTimeout(tick, intervalMs - (Date.now() % 1000));
    };
    tick();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') setNow(new Date());
    });
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [focused, intervalMs]);

  return now;
}
