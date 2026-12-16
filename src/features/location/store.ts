import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/lib/storage';

export interface SavedLocation {
  latitude: number;
  longitude: number;
  /** Human-readable label, e.g. "London, United Kingdom". */
  label: string;
  countryCode: string | null;
  source: 'gps' | 'manual';
  updatedAt: number;
}

interface LocationState {
  location: SavedLocation | null;
  setLocation: (l: SavedLocation) => void;
  clear: () => void;
}

/** Last known location, persisted on-device only (never synced). */
export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      location: null,
      setLocation: (location) => set({ location }),
      clear: () => set({ location: null }),
    }),
    { name: 'location', storage: persistStorage, version: 1 },
  ),
);
