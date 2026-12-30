import { useState } from 'react';
import type { Product, ProductColor, ProductSize } from '@/entities/product';

const DEFAULT_SIZE_NAME = 'M';

export interface ProductOptionSelection {
  selectedColor: ProductColor;
  selectedSize: ProductSize;
  selectColor: (colorId: string) => void;
  selectSize: (sizeName: string) => void;
}

/** 구매 영역과 피팅룸이 같은 색상과 사이즈를 가리키도록 상세 페이지에서 한 번만 쓴다. */
export function useProductOptionSelection(product: Product): ProductOptionSelection {
  const [colorId, selectColor] = useState(product.colors[0].colorId);
  const [sizeName, selectSize] = useState(DEFAULT_SIZE_NAME);
  return {
    selectedColor: product.colors.find((color) => color.colorId === colorId) ?? product.colors[0],
    selectedSize: product.sizes.find((size) => size.sizeName === sizeName) ?? product.sizes[0],
    selectColor,
    selectSize,
  };
}
