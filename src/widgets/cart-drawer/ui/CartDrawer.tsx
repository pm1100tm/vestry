import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import {
  createCartLineKey,
  MAX_CART_LINE_QUANTITY,
  useCartStore,
  type CartLine,
} from '@/entities/cart';
import { createProductImageUrl, productListQueryOptions, type Product } from '@/entities/product';
import { createCategoryPath, createProductDetailPath } from '@/shared/config';
import { formatPrice } from '@/shared/lib/format';
import { Button, ButtonLink, Icon, Notice, SideDrawer } from '@/shared/ui';
import styles from './CartDrawer.module.css';

function CartLineItem({ cartLine, product }: { cartLine: CartLine; product: Product }) {
  const changeCartLineQuantity = useCartStore((state) => state.changeCartLineQuantity);
  const removeCartLine = useCartStore((state) => state.removeCartLine);
  const closeCartDrawer = useCartStore((state) => state.closeCartDrawer);
  const { colorId, sizeName, quantity } = cartLine;
  const colorName = product.colors.find((color) => color.colorId === colorId)?.name;

  return (
    <li className={styles.line}>
      <img
        className={styles.photo}
        src={createProductImageUrl(product.productId, colorId, 'front')}
        alt=""
        width={960}
        height={1200}
      />
      <div>
        <Link
          className={styles.name}
          to={createProductDetailPath(product.productId)}
          onClick={closeCartDrawer}
        >
          {product.name}
        </Link>
        <p className={styles.option}>
          {colorName}, {sizeName}
        </p>
        <div className={styles.quantity}>
          <button
            type="button"
            className={styles.stepButton}
            aria-label="수량 줄이기"
            disabled={quantity <= 1}
            onClick={() => changeCartLineQuantity(cartLine, quantity - 1)}
          >
            <Icon name="minus" size={18} />
          </button>
          <span aria-live="polite">{quantity}</span>
          <button
            type="button"
            className={styles.stepButton}
            aria-label="수량 늘리기"
            disabled={quantity >= MAX_CART_LINE_QUANTITY}
            onClick={() => changeCartLineQuantity(cartLine, quantity + 1)}
          >
            <Icon name="plus" size={18} />
          </button>
        </div>
      </div>
      <div className={styles.lineEnd}>
        <strong>{formatPrice(product.price * quantity)}</strong>
        <Button variant="quiet" onClick={() => removeCartLine(cartLine)}>
          빼기
        </Button>
      </div>
    </li>
  );
}

export function CartDrawer() {
  const cartLines = useCartStore((state) => state.cartLines);
  const isCartDrawerOpen = useCartStore((state) => state.isCartDrawerOpen);
  const closeCartDrawer = useCartStore((state) => state.closeCartDrawer);
  const { data: products = [] } = useQuery({
    ...productListQueryOptions(),
    enabled: isCartDrawerOpen,
  });
  const cartItems = cartLines.flatMap((cartLine) => {
    const product = products.find(({ productId }) => productId === cartLine.productId);
    return product ? [{ cartLine, product }] : [];
  });
  const totalPrice = cartItems.reduce(
    (total, { cartLine, product }) => total + product.price * cartLine.quantity,
    0,
  );

  return (
    <SideDrawer
      title="장바구니"
      isOpen={isCartDrawerOpen}
      onClose={closeCartDrawer}
      footer={
        cartItems.length > 0 && (
          <div className={styles.summary}>
            <p className={styles.total}>
              합계 <strong>{formatPrice(totalPrice)}</strong>
            </p>
            <p className={styles.demoNotice}>데모 사이트라 결제는 할 수 없습니다.</p>
          </div>
        )
      }
    >
      {cartLines.length === 0 ? (
        <Notice
          title="아직 담은 옷이 없습니다"
          description="마음에 드는 옷을 내 치수로 입어 보고 담아 보세요."
          action={
            <ButtonLink to={createCategoryPath()} onClick={closeCartDrawer}>
              옷 보러 가기
            </ButtonLink>
          }
        />
      ) : (
        <ul className={styles.lines}>
          {cartItems.map(({ cartLine, product }) => (
            <CartLineItem key={createCartLineKey(cartLine)} cartLine={cartLine} product={product} />
          ))}
        </ul>
      )}
    </SideDrawer>
  );
}
