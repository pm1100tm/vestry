export type { ProductListFilters, ProductSortOrder } from './api/product-api';
export { productDetailQueryOptions, productListQueryOptions } from './api/product-queries';
export {
  evaluateSizeFit,
  recommendSize,
  type FitVerdict,
  type GirthPart,
  type PartFit,
  type SizeRecommendation,
} from './lib/evaluate-size-fit';
export {
  createProductGallery,
  createProductImageUrl,
  type ProductImage,
} from './lib/product-images';
export {
  PRODUCT_CATEGORIES,
  PRODUCT_CATEGORY_LABELS,
  PRODUCT_TARGET_GENDER_LABELS,
} from './model/product-labels';
export type {
  Product,
  ProductCategory,
  ProductColor,
  ProductSize,
  ProductTargetGender,
} from './model/types';
export { ProductCard } from './ui/ProductCard';
export { ProductPrice } from './ui/ProductPrice';
