import {
  PRODUCT_CATEGORY_LABELS,
  PRODUCT_TARGET_GENDER_LABELS,
  ProductPrice,
  type Product,
} from '@/entities/product';
import { AddToCartButton } from '@/features/add-to-cart';
import {
  ColorSwatchGroup,
  SizeSelector,
  type ProductOptionSelection,
} from '@/features/select-product-option';
import { FITTING_ROOM_SECTION_ID } from '@/shared/config';
import { ButtonLink } from '@/shared/ui';
import styles from './ProductPurchasePanel.module.css';

interface ProductPurchasePanelProps {
  product: Product;
  optionSelection: ProductOptionSelection;
}

export function ProductPurchasePanel({ product, optionSelection }: ProductPurchasePanelProps) {
  const { selectedColor, selectedSize, selectColor, selectSize } = optionSelection;
  return (
    <div className={styles.panel}>
      <div>
        <p className={styles.kind}>
          {PRODUCT_TARGET_GENDER_LABELS[product.targetGender]}{' '}
          {PRODUCT_CATEGORY_LABELS[product.category]}
        </p>
        <h1 className={styles.name}>{product.name}</h1>
        <p className={styles.summary}>{product.summary}</p>
      </div>
      <div className={styles.price}>
        <ProductPrice product={product} />
      </div>
      <ColorSwatchGroup
        colors={product.colors}
        selectedColor={selectedColor}
        onSelectColor={selectColor}
      />
      <SizeSelector sizes={product.sizes} selectedSize={selectedSize} onSelectSize={selectSize} />
      <div className={styles.actions}>
        <ButtonLink size="large" isFullWidth to={`#${FITTING_ROOM_SECTION_ID}`} replace>
          내 치수로 입어보기
        </ButtonLink>
        <AddToCartButton
          option={{
            productId: product.productId,
            colorId: selectedColor.colorId,
            sizeName: selectedSize.sizeName,
          }}
        />
      </div>
      <p className={styles.delivery}>
        5만원 이상 무료 배송이며, 오후 2시 전에 주문하면 오늘 출고합니다.
      </p>
    </div>
  );
}
