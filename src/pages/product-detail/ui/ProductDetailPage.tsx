import { useQuery } from '@tanstack/react-query';
import { lazy, Suspense, useEffect } from 'react';
import { useLocation, useParams } from 'react-router';
import { createProductGallery, productDetailQueryOptions, type Product } from '@/entities/product';
import { useProductOptionSelection } from '@/features/select-product-option';
import { ApiError } from '@/shared/api';
import { createCategoryPath, FITTING_ROOM_SECTION_ID } from '@/shared/config';
import { useDocumentTitle } from '@/shared/lib/react-hooks';
import { Button, ButtonLink, Notice, Skeleton } from '@/shared/ui';
import { ProductDescription } from '@/widgets/product-description';
import { ProductGallery } from '@/widgets/product-gallery';
import { ProductPurchasePanel } from '@/widgets/product-purchase-panel';

const OVERVIEW_CLASS_NAME =
  'mx-auto grid max-w-360 grid-cols-1 items-start gap-[clamp(2rem,5vw,5rem)] px-gutter pb-section md:grid-cols-[minmax(0,1fr)_minmax(17rem,1fr)] md:pt-6 lg:grid-cols-[minmax(0,7fr)_minmax(20rem,5fr)]';

/** 3D 라이브러리가 들어 있어 상품 사진과 가격을 먼저 보여 준 뒤에 받는다. */
const FittingRoom = lazy(() =>
  import('@/widgets/fitting-room').then((module) => ({ default: module.FittingRoom })),
);

/** 상품을 불러온 뒤에야 피팅룸이 생기므로, 주소의 #위치로 직접 이동한다. */
function useScrollToHashSection() {
  const { hash, key } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);
}

function ProductDetail({ product }: { product: Product }) {
  useScrollToHashSection();
  useDocumentTitle(product.name);
  const optionSelection = useProductOptionSelection(product);
  const { selectedColor, selectedSize } = optionSelection;
  const images = createProductGallery(product, selectedColor);

  return (
    <main>
      <div className={OVERVIEW_CLASS_NAME}>
        <ProductGallery images={images} />
        <ProductPurchasePanel product={product} optionSelection={optionSelection} />
      </div>
      <Suspense
        fallback={
          <div
            id={FITTING_ROOM_SECTION_ID}
            className="grid min-h-192 place-content-center bg-studio text-ink-muted"
          >
            피팅룸을 여는 중
          </div>
        }
      >
        <FittingRoom product={product} optionSelection={optionSelection} />
      </Suspense>
      <ProductDescription product={product} images={images} selectedSize={selectedSize} />
    </main>
  );
}

export function ProductDetailPage() {
  const { productId = '' } = useParams();
  const { data: product, error, refetch } = useQuery(productDetailQueryOptions(productId));

  if (product) return <ProductDetail key={product.productId} product={product} />;

  if (error) {
    const isMissingProduct = error instanceof ApiError && error.status === 404;
    return (
      <main className="px-gutter py-section">
        {isMissingProduct ? (
          <Notice
            title="찾는 상품이 없습니다"
            description="판매가 끝났거나 주소가 잘못되었을 수 있습니다."
            action={<ButtonLink to={createCategoryPath()}>다른 옷 보기</ButtonLink>}
          />
        ) : (
          <Notice
            isUrgent
            title="상품을 불러오지 못했습니다"
            description="인터넷 연결을 확인한 뒤 다시 시도해 주세요."
            action={<Button onClick={() => void refetch()}>다시 불러오기</Button>}
          />
        )}
      </main>
    );
  }

  return (
    <main className={OVERVIEW_CLASS_NAME} aria-busy="true">
      <Skeleton aspectRatio="4 / 5" />
      <Skeleton height="24rem" />
    </main>
  );
}
