import { calculateZakat, DEFAULT_NISAB_GRAMS, parseAmount, type ZakatInput } from '../zakat';

const base: ZakatInput = {
  goldGrams: 0,
  goldKarat: 24,
  goldPricePerGram: 100,
  silverGrams: 0,
  silverPricePerGram: 1,
  cash: 0,
  bank: 0,
  investments: 0,
  businessAssets: 0,
  receivables: 0,
  otherAssets: 0,
  liabilities: 0,
  nisabBasis: 'gold',
  nisabGoldGrams: DEFAULT_NISAB_GRAMS.gold,
  nisabSilverGrams: DEFAULT_NISAB_GRAMS.silver,
};

describe('calculateZakat', () => {
  it('charges 2.5% of net wealth at or above nisab', () => {
    const r = calculateZakat({ ...base, cash: 10_000 }); // nisab = 85 × 100 = 8,500
    expect(r.nisabValue).toBe(8500);
    expect(r.meetsNisab).toBe(true);
    expect(r.zakatDue).toBe(250);
  });

  it('owes nothing below nisab', () => {
    const r = calculateZakat({ ...base, cash: 8000 });
    expect(r.meetsNisab).toBe(false);
    expect(r.zakatDue).toBe(0);
  });

  it('values gold by karat and deducts liabilities', () => {
    const r = calculateZakat({ ...base, goldGrams: 120, goldKarat: 18, bank: 2000, liabilities: 1000 });
    expect(r.goldValue).toBe(9000); // 120 × 18/24 × 100
    expect(r.net).toBe(10_000);
    expect(r.zakatDue).toBe(250);
  });

  it('silver basis gives a lower threshold', () => {
    const r = calculateZakat({ ...base, nisabBasis: 'silver', cash: 1000 }); // nisab = 595 × 1
    expect(r.nisabValue).toBe(595);
    expect(r.zakatDue).toBe(25);
  });

  it('reports an unknown nisab when the basis price is missing', () => {
    const r = calculateZakat({ ...base, goldPricePerGram: 0, cash: 50_000 });
    expect(r.nisabValue).toBeNull();
    expect(r.meetsNisab).toBeNull();
    expect(r.zakatDue).toBe(0);
  });

  it('ignores negative or invalid inputs and never goes below zero', () => {
    const r = calculateZakat({ ...base, cash: -500, bank: Number.NaN, liabilities: 1e9 });
    expect(r.totalAssets).toBe(0);
    expect(r.net).toBe(0);
  });
});

describe('parseAmount', () => {
  it.each([
    ['1,234.5', 1234.5],
    ['١٢٣٤٫٥', 1234.5],
    ['۱۰۰', 100],
    ['  2 500 ', 2500],
    ['abc', 0],
    ['-5', 0],
  ])('parses %p', (input, expected) => {
    expect(parseAmount(input)).toBe(expected);
  });
});
