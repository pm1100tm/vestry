import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import {
  PRODUCT_CATEGORIES,
  type ProductListFilters,
  type ProductSortOrder,
} from '@/entities/product';

const SORT_ORDERS: ProductSortOrder[] = ['popular', 'newest', 'price-low', 'price-high'];
const GENDERS = ['female', 'male'] as const;

const findAllowedValue = <TValue extends string>(
  allowedValues: ReadonlyArray<TValue>,
  value: string | null,
) => allowedValues.find((allowedValue) => allowedValue === value);

/** 필터를 주소에 담아 새로고침, 뒤로 가기, 링크 공유에서 그대로 유지한다. */
export function useProductFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo<ProductListFilters>(
    () => ({
      category: findAllowedValue(PRODUCT_CATEGORIES, searchParams.get('category')),
      gender: findAllowedValue(GENDERS, searchParams.get('gender')),
      sortOrder: findAllowedValue(SORT_ORDERS, searchParams.get('sort')),
    }),
    [searchParams],
  );

  const changeFilter = (name: 'category' | 'gender' | 'sort', value: string | undefined) =>
    setSearchParams(
      (currentParams) => {
        if (value) currentParams.set(name, value);
        else currentParams.delete(name);
        return currentParams;
      },
      { preventScrollReset: true, replace: true },
    );

  const resetFilters = () => setSearchParams({}, { preventScrollReset: true });

  return { filters, changeFilter, resetFilters };
}
