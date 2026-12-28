import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useEffect, useState } from 'react';

import { stopAdhan, useAdhanPlayback } from '@/features/notifications/adhanPlayer';

import { locateAyah, type AyahRange } from '../quran';
import { useQuranSettings } from '../store';
import { ayahAudioUrl, getReciter } from './reciters';

export interface Recitation {
  /** Ayah being recited, or null when stopped. */
  index: number | null;
  playing: boolean;
  loading: boolean;
  failed: boolean;
  /** Starts at an ayah, or resumes where it paused. */
  play: (from: number) => void;
  pause: () => void;
  stop: () => void;
}

/**
 * Recites the ayat of a surah or para one after another, in the reader's
 * chosen voice, streaming each ayah from Quran.com.
 */
export function useRecitation(range: AyahRange): Recitation {
  const reciter = getReciter(useQuranSettings((s) => s.reciter));
  const player = useAudioPlayer(null, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);
  const [index, setIndex] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);

  const load = (at: number) => {
    const { surah, ayah } = locateAyah(at);
    setIndex(at);
    setFailed(false);
    player.replace(ayahAudioUrl(reciter, surah.number, ayah));
    player.play();
  };

  // One ayah ended: go on to the next, and stop at the end of the surah or para.
  useEffect(() => {
    const subscription = player.addListener('playbackStatusUpdate', (update) => {
      if (!update.didJustFinish || index === null) return;
      if (index + 1 < range.end) load(index + 1);
      else setIndex(null);
    });
    return () => subscription.remove();
  });

  // A new voice takes over from the ayah being recited.
  useEffect(() => {
    if (index === null || !player.playing) return;
    const { surah, ayah } = locateAyah(index);
    player.replace(ayahAudioUrl(reciter, surah.number, ayah));
    player.play();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reacts to a change of reciter only
  }, [reciter.id]);

  // The recitation gives way to the adhan.
  useEffect(
    () =>
      useAdhanPlayback.subscribe((s) => {
        if (s.playing) player.pause();
      }),
    [player],
  );

  // A recording that does not load (no internet) leaves the player waiting; report it.
  useEffect(() => {
    if (index === null || status.isLoaded || status.playing) return;
    const timer = setTimeout(() => setFailed(true), 12_000);
    return () => clearTimeout(timer);
  }, [index, status.isLoaded, status.playing]);

  return {
    index,
    playing: status.playing,
    loading: index !== null && !status.isLoaded && !failed,
    failed,
    play: (from) => {
      stopAdhan();
      // Playing pauses other audio, and goes on with the ringer switched off.
      void setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false, interruptionMode: 'doNotMix' }).catch(() => {});
      if (index === from && status.isLoaded && !failed) player.play();
      else load(from);
    },
    pause: () => player.pause(),
    stop: () => {
      player.pause();
      setIndex(null);
    },
  };
}
