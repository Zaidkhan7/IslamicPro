import { getLocales } from 'expo-localization';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/lib/storage';

import { DEFAULT_NISAB_GRAMS, type Karat, type NisabBasis } from './zakat';

export const AMOUNT_FIELDS = [
  'cash',
  'bank',
  'investments',
  'businessAssets',
  'receivables',
  'otherAssets',
  'liabilities',
] as const;
export type AmountField = (typeof AMOUNT_FIELDS)[number];

/** Raw text as typed, so partially-typed numbers aren't reformatted mid-edit. */
interface ZakatFormState {
  currency: string;
  amounts: Record<AmountField, string>;
  goldGrams: string;
  goldKarat: Karat;
  goldPrice: string;
  silverGrams: string;
  silverPrice: string;
  nisabBasis: NisabBasis;
  nisabGoldGrams: string;
  nisabSilverGrams: string;
  set: (patch: Partial<Omit<ZakatFormState, 'set' | 'setAmount' | 'clear'>>) => void;
  setAmount: (field: AmountField, value: string) => void;
  clear: () => void;
}

const initial = () => ({
  currency: getLocales()[0]?.currencyCode ?? 'USD',
  amounts: Object.fromEntries(AMOUNT_FIELDS.map((f) => [f, ''])) as Record<AmountField, string>,
  goldGrams: '',
  goldKarat: 24 as Karat,
  goldPrice: '',
  silverGrams: '',
  silverPrice: '',
  nisabBasis: 'gold' as NisabBasis,
  nisabGoldGrams: String(DEFAULT_NISAB_GRAMS.gold),
  nisabSilverGrams: String(DEFAULT_NISAB_GRAMS.silver),
});

/** Stored on-device only; never synced. */
export const useZakatForm = create<ZakatFormState>()(
  persist(
    (set) => ({
      ...initial(),
      set: (patch) => set(patch),
      setAmount: (field, value) => set((s) => ({ amounts: { ...s.amounts, [field]: value } })),
      clear: () => set((s) => ({ ...initial(), currency: s.currency })),
    }),
    { name: 'zakat-form', storage: persistStorage, version: 1 },
  ),
);
