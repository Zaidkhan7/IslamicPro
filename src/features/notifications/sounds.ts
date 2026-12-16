/**
 * Adhan recordings available as notification sounds.
 *
 * To add a muezzin (see docs/SETUP.md → "Adhan sounds"):
 *  1. Obtain a recording you are licensed to redistribute.
 *  2. Convert to .wav (iOS: ≤ 30 s, linear PCM/IMA4) and place in assets/sounds/.
 *  3. Add the path to the expo-notifications plugin `sounds` array in app.config.ts.
 *  4. Register it below with the base filename.
 *
 * Android notification channels lock their sound at creation, so each muezzin
 * gets its own channel (`adhan_<id>`).
 */
export interface Muezzin {
  id: string;
  name: string;
  /** Base filename of the bundled sound, e.g. 'adhan_makkah.wav'. */
  file: string;
}

export const MUEZZINS: Muezzin[] = [];

export function findMuezzin(id: string): Muezzin | undefined {
  return MUEZZINS.find((m) => m.id === id);
}
