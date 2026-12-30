import { beforeEach, describe, expect, it } from 'vitest';
import { MAX_CART_LINE_QUANTITY, useCartStore } from './cart-store';

const blackMedium = { productId: 'semi-crop-tee', colorId: 'black', sizeName: 'M' };
const blackLarge = { ...blackMedium, sizeName: 'L' };

describe('useCartStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useCartStore.setState(useCartStore.getInitialState(), true);
  });

  it('같은 옵션을 다시 담으면 수량을 늘리고, 다른 사이즈는 따로 담는다', () => {
    const { addCartLine } = useCartStore.getState();
    addCartLine(blackMedium);
    addCartLine(blackMedium);
    addCartLine(blackLarge);
    expect(useCartStore.getState().cartLines).toEqual([
      { ...blackMedium, quantity: 2 },
      { ...blackLarge, quantity: 1 },
    ]);
  });

  it('수량은 1과 최대 수량 사이로 유지한다', () => {
    const { addCartLine, changeCartLineQuantity } = useCartStore.getState();
    addCartLine(blackMedium);
    changeCartLineQuantity(blackMedium, 0);
    expect(useCartStore.getState().cartLines[0].quantity).toBe(1);
    changeCartLineQuantity(blackMedium, 999);
    expect(useCartStore.getState().cartLines[0].quantity).toBe(MAX_CART_LINE_QUANTITY);
  });

  it('고른 옵션만 뺀다', () => {
    const { addCartLine, removeCartLine } = useCartStore.getState();
    addCartLine(blackMedium);
    addCartLine(blackLarge);
    removeCartLine(blackMedium);
    expect(useCartStore.getState().cartLines).toEqual([{ ...blackLarge, quantity: 1 }]);
  });
});
