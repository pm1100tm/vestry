import type { Product, ProductColor } from '../model/types';

/** tools/product-images/shot-list.ts 의 촬영 순서와 같다. */
const GALLERY_VIEWS = [
  { view: 'front', description: '앞모습' },
  { view: 'worn-front', description: '마네킹이 입은 전체 모습' },
  { view: 'worn-angle', description: '마네킹이 입은 비스듬한 모습' },
  { view: 'back', description: '뒷모습' },
  { view: 'side', description: '옆모습' },
  { view: 'detail', description: '원단과 마감 확대' },
] as const;

export type ProductImageView = (typeof GALLERY_VIEWS)[number]['view'];

export interface ProductImage {
  view: ProductImageView;
  url: string;
  alternativeText: string;
}

export const createProductImageUrl = (productId: string, colorId: string, view: ProductImageView) =>
  `${import.meta.env.BASE_URL}images/products/${productId}/${colorId}/${view}.webp`;

export const createProductGallery = (product: Product, color: ProductColor): ProductImage[] =>
  GALLERY_VIEWS.map(({ view, description }) => ({
    view,
    url: createProductImageUrl(product.productId, color.colorId, view),
    alternativeText: `${product.name} ${color.name}, ${description}`,
  }));
