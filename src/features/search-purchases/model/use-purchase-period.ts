import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import type { PurchasePeriod } from '@/entities/purchase';
import { isCalendarDate } from '@/shared/lib/calendar-date';

const findCalendarDate = (text: string | null) => (text && isCalendarDate(text) ? text : undefined);

/** 검색 기간을 주소에 담아 새로고침하거나 상품을 보고 돌아와도 그대로 유지한다. */
export function usePurchasePeriod() {
  const [searchParams, setSearchParams] = useSearchParams();

  const period = useMemo<PurchasePeriod>(
    () => ({
      startOn: findCalendarDate(searchParams.get('from')),
      endOn: findCalendarDate(searchParams.get('to')),
    }),
    [searchParams],
  );

  const changePeriod = ({ startOn, endOn }: PurchasePeriod) =>
    setSearchParams(
      { ...(startOn && { from: startOn }), ...(endOn && { to: endOn }) },
      { preventScrollReset: true, replace: true },
    );

  return { period, changePeriod };
}
