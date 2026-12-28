import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/lib/storage';

import type { Answer } from './service';

export interface Turn {
  id: string;
  question: string;
  answer: Answer;
  reported?: boolean;
}

interface AskState {
  /** Whether the user agreed that questions are sent to the AI provider. */
  agreed: boolean;
  /** The conversation. It is kept on this phone only. */
  turns: Turn[];
  agree: () => void;
  add: (turn: Turn) => void;
  markReported: (id: string) => void;
  clear: () => void;
}

const MAX_TURNS = 50;

export const useAskStore = create<AskState>()(
  persist(
    (set) => ({
      agreed: false,
      turns: [],
      agree: () => set({ agreed: true }),
      add: (turn) => set((s) => ({ turns: [...s.turns, turn].slice(-MAX_TURNS) })),
      markReported: (id) => set((s) => ({ turns: s.turns.map((t) => (t.id === id ? { ...t, reported: true } : t)) })),
      clear: () => set({ turns: [] }),
    }),
    { name: 'ask', storage: persistStorage, version: 1 },
  ),
);
