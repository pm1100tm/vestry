import { Link } from 'react-router';
import { createProductImageUrl } from '@/entities/product';
import type { Purchase } from '@/entities/purchase';
import { createProductDetailPath } from '@/shared/config';
import { formatCalendarDate } from '@/shared/lib/calendar-date';
import { formatPrice } from '@/shared/lib/format';

export function PurchaseCard({ purchase }: { purchase: Purchase }) {
  const { purchaseId, purchasedOn, purchaseLines } = purchase;
  const totalPrice = purchaseLines.reduce(
    (total, { unitPrice, quantity }) => total + unitPrice * quantity,
    0,
  );

  return (
    <article className="grid gap-4 border-[1.5px] border-line p-5">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-line pb-3">
        <h3 className="font-semibold tabular-nums">
          <time dateTime={purchasedOn}>{formatCalendarDate(purchasedOn)}</time>
        </h3>
        <p className="text-small text-ink-muted tabular-nums">주문번호 {purchaseId}</p>
      </header>
      <ul className="grid gap-4">
        {purchaseLines.map((purchaseLine) => {
          const { productId, productName, colorId, colorName, sizeName, quantity, unitPrice } =
            purchaseLine;
          return (
            <li
              key={`${productId}/${colorId}/${sizeName}`}
              className="grid grid-cols-[4.5rem_1fr_auto] gap-4"
            >
              <img
                className="w-full bg-studio-light"
                src={createProductImageUrl(productId, colorId, 'front')}
                alt=""
                width={960}
                height={1200}
                loading="lazy"
              />
              <div>
                <Link
                  className="font-medium underline-offset-[0.25em] hover:underline"
                  to={createProductDetailPath(productId)}
                >
                  {productName}
                </Link>
                <p className="text-small text-ink-muted">
                  {colorName}, {sizeName}, {quantity}개
                </p>
              </div>
              <span className="tabular-nums">{formatPrice(unitPrice * quantity)}</span>
            </li>
          );
        })}
      </ul>
      <p className="flex items-baseline justify-between border-t border-line pt-3">
        합계 <strong className="text-lead tabular-nums">{formatPrice(totalPrice)}</strong>
      </p>
    </article>
  );
}
