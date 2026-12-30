import type { Product, ProductCategory } from '@/entities/product';

/** 숫자가 클수록 바깥에 입는다. */
const LAYER_ORDER: Record<ProductCategory, number> = {
  bottom: 0,
  dress: 1,
  set: 1,
  top: 1,
  outer: 2,
};

export const sortFromInnerToOuter = (products: Product[]) =>
  [...products].sort((a, b) => LAYER_ORDER[a.category] - LAYER_ORDER[b.category]);

/** 원피스는 상의나 하의와 한 벌로 입지 않는다. */
const EXCLUSIVE_CATEGORIES: Partial<Record<ProductCategory, ProductCategory[]>> = {
  dress: ['top', 'bottom'],
  top: ['dress'],
  bottom: ['dress'],
};

const isMadeForSameGender = (product: Product, candidate: Product) =>
  product.targetGender === 'unisex' ||
  candidate.targetGender === 'unisex' ||
  candidate.targetGender === product.targetGender;

/** 셔츠가 포함된 재킷과 상의, 긴 코트와 폭이 넓은 치마처럼 어울리지 않는 조합은 뺀다. */
const canShareOutfit = (product: Product, candidate: Product) =>
  isMadeForSameGender(product, candidate) &&
  candidate.companionCategories.includes(product.category) &&
  !candidate.incompatibleProductIds.includes(product.productId) &&
  !product.incompatibleProductIds.includes(candidate.productId);

export interface CompanionGroup {
  category: ProductCategory;
  candidates: Product[];
}

export const groupCompanionCandidates = (
  product: Product,
  allProducts: Product[],
): CompanionGroup[] =>
  product.companionCategories.map((category) => ({
    category,
    candidates: allProducts.filter(
      (candidate) => candidate.category === category && canShareOutfit(product, candidate),
    ),
  }));

/** 같은 종류는 한 벌만, 함께 입을 수 없는 종류는 벗고 입는다. 입은 옷을 다시 고르면 벗는다. */
export function toggleCompanion(wornCompanions: Product[], toggled: Product): Product[] {
  const replacedCategories = [toggled.category, ...(EXCLUSIVE_CATEGORIES[toggled.category] ?? [])];
  const others = wornCompanions.filter(({ category }) => !replacedCategories.includes(category));
  const isAlreadyWorn = wornCompanions.some(({ productId }) => productId === toggled.productId);
  if (isAlreadyWorn) {
    return wornCompanions.filter(({ productId }) => productId !== toggled.productId);
  }
  return [...others, toggled];
}
