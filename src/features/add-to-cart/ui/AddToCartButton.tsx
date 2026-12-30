import { useCartStore, type CartLineOption } from '@/entities/cart';
import { Button } from '@/shared/ui';

export function AddToCartButton({ option }: { option: CartLineOption }) {
  const addCartLine = useCartStore((state) => state.addCartLine);
  const openCartDrawer = useCartStore((state) => state.openCartDrawer);
  return (
    <Button
      variant="secondary"
      size="large"
      isFullWidth
      onClick={() => {
        addCartLine(option);
        openCartDrawer();
      }}
    >
      장바구니에 담기
    </Button>
  );
}
