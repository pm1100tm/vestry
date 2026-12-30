import { describe, expect, it } from 'vitest';
import type { Purchase } from '../model/types';
import { selectPurchasesInPeriod } from './select-purchases-in-period';

const createPurchase = (purchasedOn: string): Purchase => ({
  purchaseId: `order-${purchasedOn}`,
  purchasedOn,
  purchaseLines: [],
});
const purchases = ['2026-10-01', '2026-12-31', '2026-11-15'].map(createPurchase);

const selectDates = (period: { startOn?: string; endOn?: string }) =>
  selectPurchasesInPeriod(purchases, period).map(({ purchasedOn }) => purchasedOn);

describe('selectPurchasesInPeriod', () => {
  it('기간을 정하지 않으면 모두 최근 순으로 보여 준다', () => {
    expect(selectDates({})).toEqual(['2026-12-31', '2026-11-15', '2026-10-01']);
  });

  it('시작일과 종료일에 산 것도 포함한다', () => {
    expect(selectDates({ startOn: '2026-10-01', endOn: '2026-11-15' })).toEqual([
      '2026-11-15',
      '2026-10-01',
    ]);
  });

  it('한쪽 날짜만 정할 수 있다', () => {
    expect(selectDates({ startOn: '2026-11-16' })).toEqual(['2026-12-31']);
    expect(selectDates({ endOn: '2026-10-31' })).toEqual(['2026-10-01']);
  });
});
