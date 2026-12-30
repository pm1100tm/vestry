import { useQuery } from '@tanstack/react-query';
import { ProductCard, productListQueryOptions } from '@/entities/product';
import { ProductFilterBar, useProductFilters } from '@/features/filter-products';
import { PRODUCT_LIST_SECTION_ID } from '@/shared/config';
import { Button, Notice, Skeleton } from '@/shared/ui';
import styles from './ProductCatalog.module.css';

const SKELETON_CARD_COUNT = 8;
const PRIORITY_CARD_COUNT = 4;

export function ProductCatalog() {
  const { filters, changeFilter, resetFilters } = useProductFilters();
  const {
    data: products,
    isError,
    isPlaceholderData,
    refetch,
  } = useQuery(productListQueryOptions(filters));

  return (
    <section
      id={PRODUCT_LIST_SECTION_ID}
      className={styles.catalog}
      aria-labelledby="catalog-title"
    >
      <h2 id="catalog-title" className={styles.title}>
        입어볼 수 있는 옷{products && <span className={styles.count}>{products.length}벌</span>}
      </h2>
      <ProductFilterBar filters={filters} onChangeFilter={changeFilter} />
      {isError ? (
        <Notice
          isUrgent
          title="상품을 불러오지 못했습니다"
          description="인터넷 연결을 확인한 뒤 다시 시도해 주세요."
          action={<Button onClick={() => void refetch()}>다시 불러오기</Button>}
        />
      ) : products?.length === 0 ? (
        <Notice
          title="조건에 맞는 옷이 없습니다"
          description="다른 종류를 고르거나 조건을 지워 보세요."
          action={<Button onClick={resetFilters}>조건 모두 지우기</Button>}
        />
      ) : (
        <ul className={styles.grid} aria-busy={!products || isPlaceholderData}>
          {products
            ? products.map((product, index) => (
                <li key={product.productId}>
                  <ProductCard product={product} isPriority={index < PRIORITY_CARD_COUNT} />
                </li>
              ))
            : Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
                <li key={index}>
                  <Skeleton aspectRatio="4 / 5" />
                </li>
              ))}
        </ul>
      )}
    </section>
  );
}
