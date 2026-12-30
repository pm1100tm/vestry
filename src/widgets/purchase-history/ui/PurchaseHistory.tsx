import { useQuery } from '@tanstack/react-query';
import { purchaseListQueryOptions } from '@/entities/purchase';
import { PurchasePeriodForm, usePurchasePeriod } from '@/features/search-purchases';
import { CURRENT_USER_ID } from '@/shared/config';
import { Button, Notice, Skeleton } from '@/shared/ui';
import { PurchaseCard } from './PurchaseCard';

export function PurchaseHistory() {
  const { period, changePeriod } = usePurchasePeriod();
  const {
    data: purchases,
    isError,
    isPlaceholderData,
    refetch,
  } = useQuery(purchaseListQueryOptions(CURRENT_USER_ID, period));
  const isSearching = Boolean(period.startOn || period.endOn);

  return (
    <section className="grid gap-5" aria-labelledby="purchase-history-title">
      <h2 id="purchase-history-title" className="text-lead font-bold">
        구매내역
        <span className="ml-2 font-normal text-ink-muted" role="status">
          {purchases && `${purchases.length}건`}
        </span>
      </h2>
      <PurchasePeriodForm period={period} onChangePeriod={changePeriod} />
      {isError ? (
        <Notice
          isUrgent
          title="구매내역을 불러오지 못했습니다"
          description="인터넷 연결을 확인한 뒤 다시 시도해 주세요."
          action={<Button onClick={() => void refetch()}>다시 불러오기</Button>}
        />
      ) : !purchases ? (
        <Skeleton height="16rem" />
      ) : purchases.length === 0 ? (
        <Notice
          title={isSearching ? '이 기간에 산 옷이 없습니다' : '아직 산 옷이 없습니다'}
          description={isSearching ? '기간을 넓혀서 다시 조회해 보세요.' : undefined}
        />
      ) : (
        <ul className="grid gap-4" aria-busy={isPlaceholderData}>
          {purchases.map((purchase) => (
            <li key={purchase.purchaseId}>
              <PurchaseCard purchase={purchase} />
            </li>
          ))}
        </ul>
      )}
      <p className="text-small text-ink-muted">
        데모 사이트라 결제할 수 없어 예시 구매내역을 보여 줍니다.
      </p>
    </section>
  );
}
