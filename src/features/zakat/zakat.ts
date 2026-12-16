/**
 * Zakat on wealth (pure).
 *
 * Methodology shown to the user (and pending scholar review, see CONTENT_POLICY):
 *  - Rate: 2.5% of net zakatable wealth held for one lunar year (hawl).
 *  - Nisab: the value of a gold OR silver weight threshold; the basis is the
 *    user's choice. Defaults are the widely used 85 g gold / 595 g silver;
 *    some scholars use 87.48 g / 612.36 g, so the weights are editable.
 *  - Gold is valued by its pure-gold content (karat / 24) at the 24k price.
 *  - Debts due now are deducted.
 * This calculator does not cover livestock, crops, or complex business cases.
 */
export type NisabBasis = 'gold' | 'silver';
export const ZAKAT_RATE = 0.025;
export const DEFAULT_NISAB_GRAMS = { gold: 85, silver: 595 } as const;
export const KARATS = [24, 22, 21, 18] as const;
export type Karat = (typeof KARATS)[number];

export interface ZakatInput {
  goldGrams: number;
  goldKarat: Karat;
  /** Price of 1 g of 24k gold in the user's currency. */
  goldPricePerGram: number;
  silverGrams: number;
  /** Price of 1 g of pure silver. */
  silverPricePerGram: number;
  cash: number;
  bank: number;
  investments: number;
  businessAssets: number;
  receivables: number;
  otherAssets: number;
  /** Debts and bills due now. */
  liabilities: number;
  nisabBasis: NisabBasis;
  nisabGoldGrams: number;
  nisabSilverGrams: number;
}

export interface ZakatResult {
  goldValue: number;
  silverValue: number;
  totalAssets: number;
  net: number;
  /** null when the price for the chosen basis hasn't been entered. */
  nisabValue: number | null;
  meetsNisab: boolean | null;
  zakatDue: number;
}

const safe = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

export function calculateZakat(i: ZakatInput): ZakatResult {
  const goldValue = safe(i.goldGrams) * (i.goldKarat / 24) * safe(i.goldPricePerGram);
  const silverValue = safe(i.silverGrams) * safe(i.silverPricePerGram);
  const totalAssets =
    goldValue +
    silverValue +
    safe(i.cash) +
    safe(i.bank) +
    safe(i.investments) +
    safe(i.businessAssets) +
    safe(i.receivables) +
    safe(i.otherAssets);
  const net = Math.max(0, totalAssets - safe(i.liabilities));

  const price = i.nisabBasis === 'gold' ? safe(i.goldPricePerGram) : safe(i.silverPricePerGram);
  const grams = i.nisabBasis === 'gold' ? safe(i.nisabGoldGrams) : safe(i.nisabSilverGrams);
  const nisabValue = price > 0 && grams > 0 ? price * grams : null;
  const meetsNisab = nisabValue == null ? null : net >= nisabValue;
  const zakatDue = meetsNisab ? round2(net * ZAKAT_RATE) : 0;

  return { goldValue: round2(goldValue), silverValue: round2(silverValue), totalAssets: round2(totalAssets), net: round2(net), nisabValue: nisabValue == null ? null : round2(nisabValue), meetsNisab, zakatDue };
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

/** Parse user-typed amounts, tolerating thousands separators and Arabic-Indic digits. */
export function parseAmount(text: string): number {
  const western = text
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
    .replace(/[٬,\s]/g, '')
    .replace(/٫/g, '.');
  const n = Number.parseFloat(western);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}
