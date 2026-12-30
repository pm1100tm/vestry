import { calculateDiscountPercent, formatPrice } from '@/shared/lib/format';
import type { Product } from '../model/types';
import styles from './ProductPrice.module.css';

export function ProductPrice({ product }: { product: Pick<Product, 'price' | 'originalPrice'> }) {
  const { price, originalPrice } = product;
  return (
    <p className={styles.price}>
      {originalPrice && (
        <span className={styles.discount}>{calculateDiscountPercent(price, originalPrice)}%</span>
      )}
      <span>{formatPrice(price)}</span>
      {originalPrice && (
        <del className={styles.originalPrice} aria-label={`할인 전 ${formatPrice(originalPrice)}`}>
          {formatPrice(originalPrice)}
        </del>
      )}
    </p>
  );
}
