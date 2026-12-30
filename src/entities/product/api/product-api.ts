import { ApiError, fetchJson } from '@/shared/api';
import type { Product, ProductCategory, ProductTargetGender } from '../model/types';

export type ProductSortOrder = 'popular' | 'newest' | 'price-low' | 'price-high';

export interface ProductListFilters {
  category?: ProductCategory;
  gender?: Exclude<ProductTargetGender, 'unisex'>;
  sortOrder?: ProductSortOrder;
}

const PRODUCT_COMPARATORS: Record<ProductSortOrder, (a: Product, b: Product) => number> = {
  popular: (a, b) => a.popularityRank - b.popularityRank,
  newest: (a, b) => b.releasedOn.localeCompare(a.releasedOn),
  'price-low': (a, b) => a.price - b.price,
  'price-high': (a, b) => b.price - a.price,
};

/** 정적 JSON 을 쓰는 동안에는 서버가 할 거르기와 정렬을 여기서 대신한다. */
export async function fetchProducts(
  { category, gender, sortOrder = 'popular' }: ProductListFilters,
  signal?: AbortSignal,
): Promise<Product[]> {
  const products = await fetchJson<Product[]>('/products.json', signal);
  return products
    .filter((product) => !category || product.category === category)
    .filter(
      (product) => !gender || product.targetGender === gender || product.targetGender === 'unisex',
    )
    .sort(PRODUCT_COMPARATORS[sortOrder]);
}

export async function fetchProductById(productId: string, signal?: AbortSignal): Promise<Product> {
  const products = await fetchJson<Product[]>('/products.json', signal);
  const product = products.find((candidate) => candidate.productId === productId);
  if (!product) throw new ApiError(`상품이 없습니다: ${productId}`, 404);
  return product;
}
