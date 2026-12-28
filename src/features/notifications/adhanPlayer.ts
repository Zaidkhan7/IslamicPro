import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { create } from 'zustand';

import { findMuezzin } from './sounds';

/**
 * Plays a full adhan in the app: as a preview from the settings, or when a
 * prayer alert arrives while the app is open. One adhan at a time.
 */
export const useAdhanPlayback = create<{ playing: string | null }>(() => ({ playing: null }));

let player: AudioPlayer | null = null;

export function stopAdhan() {
  player?.remove();
  player = null;
  useAdhanPlayback.setState({ playing: null });
}

export function playAdhan(id: string) {
  const muezzin = findMuezzin(id);
  if (!muezzin) return;
  stopAdhan();
  // The adhan is meant to be heard even with the ringer off, and to go on if the phone
  // is locked meanwhile; other audio is lowered.
  void setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'duckOthers' }).catch(() => {});
  const current = createAudioPlayer(muezzin.audio);
  player = current;
  current.addListener('playbackStatusUpdate', (status) => {
    if (status.didJustFinish && player === current) stopAdhan();
  });
  current.play();
  useAdhanPlayback.setState({ playing: id });
}
