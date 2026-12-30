import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { fetchJson } from '@/shared/api';
import { selectPurchasesInPeriod } from '../lib/select-purchases-in-period';
import type { Purchase, PurchasePeriod } from '../model/types';

/** 정적 JSON 을 쓰는 동안에는 서버가 할 기간 검색을 여기서 대신한다. */
export const purchaseListQueryOptions = (userId: string, period: PurchasePeriod = {}) =>
  queryOptions({
    queryKey: ['purchases', userId, period],
    queryFn: async ({ signal }) =>
      selectPurchasesInPeriod(
        await fetchJson<Purchase[]>(`/users/${userId}/purchases.json`, signal),
        period,
      ),
    placeholderData: keepPreviousData,
  });
