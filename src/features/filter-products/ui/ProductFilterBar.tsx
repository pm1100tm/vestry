import {
  PRODUCT_CATEGORIES,
  PRODUCT_CATEGORY_LABELS,
  type ProductListFilters,
} from '@/entities/product';

interface ProductFilterBarProps {
  filters: ProductListFilters;
  onChangeFilter: (name: 'category' | 'gender' | 'sort', value: string | undefined) => void;
}

const CATEGORY_OPTIONS = [
  { value: undefined, label: '전체' },
  ...PRODUCT_CATEGORIES.map((category) => ({
    value: category,
    label: PRODUCT_CATEGORY_LABELS[category],
  })),
];

export function ProductFilterBar({ filters, onChangeFilter }: ProductFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div
        className="-mx-3 flex max-w-full [scrollbar-width:none] gap-1 overflow-x-auto"
        role="group"
        aria-label="옷 종류"
      >
        {CATEGORY_OPTIONS.map(({ value, label }) => (
          <button
            key={label}
            type="button"
            className="min-h-11 px-3 whitespace-nowrap text-ink-muted -outline-offset-3 hover:text-ink aria-pressed:font-semibold aria-pressed:text-ink aria-pressed:tape-underline-3"
            aria-pressed={filters.category === value}
            onClick={() => onChangeFilter('category', value)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <select
          className="min-h-11 rounded-sm border-[1.5px] border-line bg-surface px-2"
          aria-label="성별"
          value={filters.gender ?? ''}
          onChange={(event) => onChangeFilter('gender', event.currentTarget.value || undefined)}
        >
          <option value="">여성과 남성</option>
          <option value="female">여성</option>
          <option value="male">남성</option>
        </select>
        <select
          className="min-h-11 rounded-sm border-[1.5px] border-line bg-surface px-2"
          aria-label="정렬"
          value={filters.sortOrder ?? 'popular'}
          onChange={(event) => onChangeFilter('sort', event.currentTarget.value)}
        >
          <option value="popular">인기순</option>
          <option value="newest">최신순</option>
          <option value="price-low">낮은 가격순</option>
          <option value="price-high">높은 가격순</option>
        </select>
      </div>
    </div>
  );
}
