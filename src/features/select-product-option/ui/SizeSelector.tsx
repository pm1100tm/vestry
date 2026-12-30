import { useId } from 'react';
import type { ProductSize } from '@/entities/product';
import styles from './ProductOptions.module.css';

interface SizeSelectorProps {
  sizes: ProductSize[];
  selectedSize: ProductSize;
  /** 내 치수로 계산한 추천 사이즈 */
  recommendedSizeName?: string;
  onSelectSize: (sizeName: string) => void;
}

export function SizeSelector({
  sizes,
  selectedSize,
  recommendedSizeName,
  onSelectSize,
}: SizeSelectorProps) {
  const groupName = useId();
  return (
    <fieldset>
      <legend className={styles.legend}>사이즈</legend>
      <div className={styles.options}>
        {sizes.map(({ sizeName }) => (
          <label key={sizeName} className={styles.size}>
            <input
              type="radio"
              className={styles.radio}
              name={groupName}
              checked={sizeName === selectedSize.sizeName}
              onChange={() => onSelectSize(sizeName)}
            />
            {sizeName}
            {sizeName === recommendedSizeName && <span className={styles.recommended}>추천</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
