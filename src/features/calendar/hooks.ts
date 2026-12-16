import { useMemo } from 'react';

import { useSettings } from '@/features/settings/store';

import { toHijri, type HijriDate } from './hijri';

/** Hijri date for `date`, honouring the user's adjustment. */
export function useHijri(date: Date): HijriDate {
  const adjust = useSettings((s) => s.hijriAdjustment);
  const stamp = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- per calendar day
  return useMemo(() => toHijri(date, adjust), [stamp, adjust]);
}
