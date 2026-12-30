import type { ProductCategory, ProductTargetGender } from './types';

export const PRODUCT_CATEGORY_LABELS: Record<ProductCategory, string> = {
  top: '상의',
  outer: '아우터',
  bottom: '하의',
  dress: '원피스',
  set: '수트',
};

export const PRODUCT_CATEGORIES = Object.keys(PRODUCT_CATEGORY_LABELS) as ProductCategory[];

export const PRODUCT_TARGET_GENDER_LABELS: Record<ProductTargetGender, string> = {
  female: '여성',
  male: '남성',
  unisex: '남녀공용',
};
