import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { GuideId } from '@/content/hajj/guides';
import { persistStorage } from '@/lib/storage';

interface HajjState {
  /** Ids of completed steps. */
  done: Record<GuideId, string[]>;
  toggle: (guide: GuideId, step: string) => void;
  reset: (guide: GuideId) => void;
}

export const useHajjProgress = create<HajjState>()(
  persist(
    (set) => ({
      done: { umrah: [], hajj: [] },
      toggle: (guide, step) =>
        set(({ done }) => ({
          done: { ...done, [guide]: done[guide].includes(step) ? done[guide].filter((s) => s !== step) : [...done[guide], step] },
        })),
      reset: (guide) => set(({ done }) => ({ done: { ...done, [guide]: [] } })),
    }),
    { name: 'hajj', storage: persistStorage, version: 1 },
  ),
);
