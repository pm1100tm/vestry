import { describe, expect, it } from 'vitest';
import type { Product } from '@/entities/product';
import {
  groupCompanionCandidates,
  sortFromInnerToOuter,
  toggleCompanion,
} from './outfit-companions';

const createProduct = (overrides: Partial<Product>) =>
  ({
    targetGender: 'female',
    companionCategories: ['top', 'bottom', 'outer', 'dress'],
    incompatibleProductIds: [],
    ...overrides,
  }) as Product;

const knit = createProduct({
  productId: 'knit',
  category: 'top',
  companionCategories: ['bottom', 'outer'],
});
const skirt = createProduct({ productId: 'skirt', category: 'bottom' });
const denim = createProduct({ productId: 'denim', category: 'bottom' });
const menSlacks = createProduct({
  productId: 'men-slacks',
  category: 'bottom',
  targetGender: 'male',
});
const coat = createProduct({ productId: 'coat', category: 'outer' });
const jacketWithShirt = createProduct({
  productId: 'jacket-with-shirt',
  category: 'outer',
  companionCategories: ['bottom'],
});
const dress = createProduct({ productId: 'dress', category: 'dress' });

describe('outfit-companions', () => {
  it('하의, 상의, 아우터 순서로 안쪽부터 입힌다', () => {
    expect(sortFromInnerToOuter([coat, knit, skirt])).toEqual([skirt, knit, coat]);
  });

  it('같은 성별의 옷만 함께 입을 후보로 보여 준다', () => {
    const groups = groupCompanionCandidates(knit, [knit, skirt, menSlacks, coat]);
    expect(groups).toEqual([
      { category: 'bottom', candidates: [skirt] },
      { category: 'outer', candidates: [coat] },
    ]);
  });

  it('상의를 받아들이지 않는 아우터는 상의의 후보에서 뺀다', () => {
    const [, outerGroup] = groupCompanionCandidates(knit, [coat, jacketWithShirt]);
    expect(outerGroup.candidates).toEqual([coat]);
  });

  it('실루엣이 맞지 않는 상품은 어느 쪽에서 고르든 뺀다', () => {
    const longCoat = createProduct({
      productId: 'long-coat',
      category: 'outer',
      incompatibleProductIds: ['skirt'],
    });
    const candidatesFor = (product: Product, category: Product['category'], all: Product[]) =>
      groupCompanionCandidates(product, all).find((group) => group.category === category)
        ?.candidates;
    expect(candidatesFor(longCoat, 'bottom', [skirt, denim])).toEqual([denim]);
    expect(candidatesFor(skirt, 'outer', [coat, longCoat])).toEqual([coat]);
  });

  it('원피스를 고르면 상의와 하의를 벗고 입는다', () => {
    expect(toggleCompanion([knit, skirt], dress)).toEqual([dress]);
    expect(toggleCompanion([dress], skirt)).toEqual([skirt]);
  });

  it('같은 종류를 고르면 바꿔 입고, 입은 옷을 다시 고르면 벗는다', () => {
    expect(toggleCompanion([skirt, coat], denim)).toEqual([coat, denim]);
    expect(toggleCompanion([skirt, coat], coat)).toEqual([skirt]);
  });
});
