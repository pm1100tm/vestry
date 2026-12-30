export type ProductCategory = 'top' | 'outer' | 'bottom' | 'dress' | 'set';
export type ProductTargetGender = 'female' | 'male' | 'unisex';
export type ProductBadge = 'new' | 'sale';

export interface ProductColor {
  colorId: string;
  name: string;
  hex: string;
}

/** 옷의 완성 치수(cm). 둘레는 단면이 아니라 전체 둘레 */
export interface ProductSize {
  sizeName: string;
  chestCm?: number;
  waistCm?: number;
  hipsCm?: number;
  lengthCm: number;
}

/** 편하게 입으려면 옷이 몸보다 얼마나 커야 하는지 */
export interface EaseGuide {
  minimum: number;
  maximum: number;
}

export interface Product {
  productId: string;
  name: string;
  category: ProductCategory;
  targetGender: ProductTargetGender;
  price: number;
  originalPrice: number | null;
  badge: ProductBadge | null;
  summary: string;
  description: string[];
  colors: ProductColor[];
  sizes: ProductSize[];
  material: string;
  careInstructions: string[];
  easeGuideCm: EaseGuide;
  garment: { garmentId: string; drape: number };
  /** 피팅룸에서 처음부터 함께 입혀 보여 줄 상품 */
  pairedProductIds: string[];
  /** 피팅룸에서 겹쳐 입혀 볼 수 있는 옷 종류 */
  companionCategories: ProductCategory[];
  /** 실루엣이 맞지 않아 겹쳐 입을 수 없는 상품 */
  incompatibleProductIds: string[];
  popularityRank: number;
  releasedOn: string;
}
