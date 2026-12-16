import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/lib/storage';

export const TARGET_OPTIONS = [33, 99, 100, 0] as const; // 0 = no target

interface TasbihState {
  dhikrId: string;
  count: number;
  target: number;
  /** Completed rounds of the current target. */
  rounds: number;
  /** Lifetime totals per dhikr id. */
  totals: Record<string, number>;
  /** Returns true when this tap completed a round. */
  increment: () => boolean;
  undo: () => void;
  reset: () => void;
  setTarget: (t: number) => void;
  selectDhikr: (id: string, target?: number) => void;
}

export const useTasbih = create<TasbihState>()(
  persist(
    (set, get) => ({
      dhikrId: 'subhanallah',
      count: 0,
      target: 33,
      rounds: 0,
      totals: {},
      increment: () => {
        const { count, target, rounds, dhikrId, totals } = get();
        const next = count + 1;
        const completed = target > 0 && next >= target;
        set({
          count: completed ? 0 : next,
          rounds: completed ? rounds + 1 : rounds,
          totals: { ...totals, [dhikrId]: (totals[dhikrId] ?? 0) + 1 },
        });
        return completed;
      },
      undo: () => {
        const { count, dhikrId, totals, rounds, target } = get();
        if (count === 0 && rounds === 0) return;
        const total = Math.max(0, (totals[dhikrId] ?? 0) - 1);
        if (count > 0) set({ count: count - 1, totals: { ...totals, [dhikrId]: total } });
        else set({ count: target - 1, rounds: rounds - 1, totals: { ...totals, [dhikrId]: total } });
      },
      reset: () => set({ count: 0, rounds: 0 }),
      setTarget: (target) => set({ target, count: 0, rounds: 0 }),
      selectDhikr: (dhikrId, target) => set((s) => ({ dhikrId, count: 0, rounds: 0, target: target ?? s.target })),
    }),
    {
      name: 'tasbih',
      storage: persistStorage,
      version: 1,
      partialize: ({ dhikrId, count, target, rounds, totals }) => ({ dhikrId, count, target, rounds, totals }),
    },
  ),
);
