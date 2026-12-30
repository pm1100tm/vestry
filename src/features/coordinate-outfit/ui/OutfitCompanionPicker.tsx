import { createProductImageUrl, PRODUCT_CATEGORY_LABELS, type Product } from '@/entities/product';
import type { CompanionGroup } from '../model/outfit-companions';

interface OutfitCompanionPickerProps {
  companionGroups: CompanionGroup[];
  wornCompanions: Product[];
  onToggleCompanion: (product: Product) => void;
}

export function OutfitCompanionPicker({
  companionGroups,
  wornCompanions,
  onToggleCompanion,
}: OutfitCompanionPickerProps) {
  const isWorn = (product: Product) =>
    wornCompanions.some(({ productId }) => productId === product.productId);

  return (
    <div className="grid gap-5">
      {companionGroups.map(({ category, candidates }) => {
        const wornProduct = candidates.find(isWorn);
        return (
          <div
            key={category}
            role="group"
            aria-label={`함께 입을 ${PRODUCT_CATEGORY_LABELS[category]}`}
          >
            <p className="mb-2 font-semibold">
              함께 입을 {PRODUCT_CATEGORY_LABELS[category]}
              <span className="ml-2 text-small font-normal text-ink-muted">
                {wornProduct?.name ?? '입지 않음'}
              </span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {candidates.map((candidate) => (
                <button
                  key={candidate.productId}
                  type="button"
                  className="w-13 overflow-hidden rounded-sm border-[1.5px] border-line bg-studio-light hover:border-ink aria-pressed:border-ink aria-pressed:ring-[1.5px] aria-pressed:ring-ink"
                  aria-pressed={isWorn(candidate)}
                  aria-label={candidate.name}
                  title={candidate.name}
                  onClick={() => onToggleCompanion(candidate)}
                >
                  <img
                    src={createProductImageUrl(
                      candidate.productId,
                      candidate.colors[0].colorId,
                      'front',
                    )}
                    alt=""
                    width={960}
                    height={1200}
                    loading="lazy"
                    className="w-full"
                  />
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
