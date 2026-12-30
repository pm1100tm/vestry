import type { Purchase, PurchasePeriod } from '../model/types';

/** 기간 안의 구매를 최근 순으로 고른다. */
export const selectPurchasesInPeriod = (
  purchases: Purchase[],
  { startOn, endOn }: PurchasePeriod,
): Purchase[] =>
  purchases
    .filter(({ purchasedOn }) => !startOn || purchasedOn >= startOn)
    .filter(({ purchasedOn }) => !endOn || purchasedOn <= endOn)
    .sort((a, b) => b.purchasedOn.localeCompare(a.purchasedOn));
