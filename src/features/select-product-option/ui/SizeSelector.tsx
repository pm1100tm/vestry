import { useId } from 'react';
import type { ProductSize } from '@/entities/product';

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
      <legend className="mb-2.5 font-semibold">사이즈</legend>
      <div className="flex flex-wrap gap-2.5">
        {sizes.map(({ sizeName }) => (
          <label
            key={sizeName}
            className="relative grid min-h-11 min-w-15 place-items-center rounded-sm border-[1.5px] border-line bg-surface font-semibold outline-offset-3 outline-ink hover:border-ink has-checked:border-ink has-checked:bg-ink has-checked:text-surface has-focus-visible:ring-3 has-focus-visible:ring-tape has-focus-visible:outline-3"
          >
            <input
              type="radio"
              className="absolute inset-0 size-full cursor-pointer opacity-0"
              name={groupName}
              checked={sizeName === selectedSize.sizeName}
              onChange={() => onSelectSize(sizeName)}
            />
            {sizeName}
            {sizeName === recommendedSizeName && (
              <span className="absolute -top-3 -right-1.5 bg-tape px-1.5 text-xs leading-[1.6] text-ink">
                추천
              </span>
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
