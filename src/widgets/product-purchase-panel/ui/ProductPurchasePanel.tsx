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

interface ProductPurchasePanelProps {
  product: Product;
  optionSelection: ProductOptionSelection;
}

export function ProductPurchasePanel({ product, optionSelection }: ProductPurchasePanelProps) {
  const { selectedColor, selectedSize, selectColor, selectSize } = optionSelection;
  return (
    <div className="sticky top-[calc(var(--spacing-header)+1.5rem)] grid gap-7">
      <div>
        <p className="text-ink-muted">
          {PRODUCT_TARGET_GENDER_LABELS[product.targetGender]}{' '}
          {PRODUCT_CATEGORY_LABELS[product.category]}
        </p>
        <h1 className="mt-1 mb-2 text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] leading-[1.2] font-bold">
          {product.name}
        </h1>
        <p className="text-lead">{product.summary}</p>
      </div>
      <div className="text-[1.625rem]">
        <ProductPrice product={product} />
      </div>
      <ColorSwatchGroup
        colors={product.colors}
        selectedColor={selectedColor}
        onSelectColor={selectColor}
      />
      <SizeSelector sizes={product.sizes} selectedSize={selectedSize} onSelectSize={selectSize} />
      <div className="grid gap-2.5">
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
      <p className="text-small text-ink-muted">
        5만원 이상 무료 배송이며, 오후 2시 전에 주문하면 오늘 출고합니다.
      </p>
    </div>
  );
}
