import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartLineOption {
  productId: string;
  colorId: string;
  sizeName: string;
}

export interface CartLine extends CartLineOption {
  quantity: number;
}

interface CartState {
  cartLines: CartLine[];
  isCartDrawerOpen: boolean;
  addCartLine: (option: CartLineOption) => void;
  changeCartLineQuantity: (option: CartLineOption, quantity: number) => void;
  removeCartLine: (option: CartLineOption) => void;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
}

export const MAX_CART_LINE_QUANTITY = 10;

export const createCartLineKey = ({ productId, colorId, sizeName }: CartLineOption) =>
  `${productId}/${colorId}/${sizeName}`;

const isSameOption = (a: CartLineOption, b: CartLineOption) =>
  createCartLineKey(a) === createCartLineKey(b);

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      cartLines: [],
      isCartDrawerOpen: false,
      addCartLine: (option) =>
        set(({ cartLines }) => {
          const existingLine = cartLines.find((line) => isSameOption(line, option));
          if (!existingLine) return { cartLines: [...cartLines, { ...option, quantity: 1 }] };
          return {
            cartLines: cartLines.map((line) =>
              line === existingLine
                ? { ...line, quantity: Math.min(MAX_CART_LINE_QUANTITY, line.quantity + 1) }
                : line,
            ),
          };
        }),
      changeCartLineQuantity: (option, quantity) =>
        set(({ cartLines }) => ({
          cartLines: cartLines.map((line) =>
            isSameOption(line, option)
              ? { ...line, quantity: Math.min(MAX_CART_LINE_QUANTITY, Math.max(1, quantity)) }
              : line,
          ),
        })),
      removeCartLine: (option) =>
        set(({ cartLines }) => ({
          cartLines: cartLines.filter((line) => !isSameOption(line, option)),
        })),
      openCartDrawer: () => set({ isCartDrawerOpen: true }),
      closeCartDrawer: () => set({ isCartDrawerOpen: false }),
    }),
    {
      name: 'gabong-cart',
      version: 1,
      partialize: ({ cartLines }) => ({ cartLines }),
    },
  ),
);

export const useCartItemCount = () =>
  useCartStore(({ cartLines }) => cartLines.reduce((total, { quantity }) => total + quantity, 0));
