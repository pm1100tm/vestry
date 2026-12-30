import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { fetchProductById, fetchProducts, type ProductListFilters } from './product-api';

const PRODUCT_STALE_TIME = 5 * 60 * 1000;

export const productListQueryOptions = (filters: ProductListFilters = {}) =>
  queryOptions({
    queryKey: ['products', 'list', filters],
    queryFn: ({ signal }) => fetchProducts(filters, signal),
    staleTime: PRODUCT_STALE_TIME,
    placeholderData: keepPreviousData,
  });

export const productDetailQueryOptions = (productId: string) =>
  queryOptions({
    queryKey: ['products', 'detail', productId],
    queryFn: ({ signal }) => fetchProductById(productId, signal),
    staleTime: PRODUCT_STALE_TIME,
  });
