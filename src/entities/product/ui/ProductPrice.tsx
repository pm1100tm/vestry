import { calculateDiscountPercent, formatPrice } from '@/shared/lib/format';
import type { Product } from '../model/types';

export function ProductPrice({ product }: { product: Pick<Product, 'price' | 'originalPrice'> }) {
  const { price, originalPrice } = product;
  return (
    <p className="flex flex-wrap items-baseline gap-[0.4em] font-semibold tabular-nums">
      {originalPrice && (
        <span className="text-basting">{calculateDiscountPercent(price, originalPrice)}%</span>
      )}
      <span>{formatPrice(price)}</span>
      {originalPrice && (
        <del
          className="text-[0.82em] font-normal text-ink-muted"
          aria-label={`할인 전 ${formatPrice(originalPrice)}`}
        >
          {formatPrice(originalPrice)}
        </del>
      )}
    </p>
  );
}
