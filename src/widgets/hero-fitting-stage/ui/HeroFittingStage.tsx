import { useQuery } from '@tanstack/react-query';
import { lazy, Suspense } from 'react';
import { Link } from 'react-router';
import { useBodyProfileStore, type BodyGender } from '@/entities/body-profile';
import { productListQueryOptions } from '@/entities/product';
import { GenderSelector, MeasurementSlider } from '@/features/edit-body-measurements';
import { createProductDetailPath, FITTING_ROOM_SECTION_ID } from '@/shared/config';
import { ButtonLink, ErrorBoundary } from '@/shared/ui';
import styles from './HeroFittingStage.module.css';

/** 3D 라이브러리는 크기 때문에 글과 버튼을 먼저 보여 준 뒤에 받는다. */
const HeroMannequinStage = lazy(() => import('./HeroMannequinStage'));

interface HeroLook {
  productId: string;
  colorId: string;
}

/** 안쪽 옷부터 바깥 옷 순서 */
const HERO_LOOKS: Record<BodyGender, HeroLook[]> = {
  female: [
    { productId: 'wide-slacks', colorId: 'graphite' },
    { productId: 'cable-turtleneck', colorId: 'burgundy' },
  ],
  male: [
    { productId: 'wool-slacks', colorId: 'charcoal' },
    { productId: 'work-shirt', colorId: 'sky' },
  ],
};

export function HeroFittingStage() {
  const gender = useBodyProfileStore((state) => state.gender);
  const { data: products = [] } = useQuery(productListQueryOptions());
  const looks = HERO_LOOKS[gender];
  const wornProducts = looks.flatMap(
    ({ productId }) => products.find((product) => product.productId === productId) ?? [],
  );
  const mainLook = looks[looks.length - 1];

  return (
    <section className={styles.hero}>
      <div className={styles.copy}>
        <h1 className={styles.headline}>
          사기 전에
          <br />
          입어보세요
        </h1>
        <p className={styles.lead}>
          키와 몸무게를 맞추면 마네킹이 내 체형으로 바뀝니다. 옆에 선 줄자를 위아래로 밀어 보세요.
        </p>
        <div className={styles.controls}>
          <GenderSelector />
          <MeasurementSlider measurementName="weightKg" />
        </div>
        <ButtonLink
          size="large"
          to={`${createProductDetailPath(mainLook.productId)}#${FITTING_ROOM_SECTION_ID}`}
        >
          이 옷, 내 치수로 입어보기
        </ButtonLink>
      </div>
      <div className={styles.stage}>
        <ErrorBoundary
          fallback={
            <p className={styles.stageMessage}>이 브라우저에서는 3D 마네킹을 표시할 수 없습니다.</p>
          }
        >
          <Suspense fallback={<p className={styles.stageMessage}>마네킹을 세우는 중</p>}>
            <HeroMannequinStage looks={looks} wornProducts={wornProducts} />
          </Suspense>
        </ErrorBoundary>
      </div>
      <div className={styles.wornItems}>
        <p>입고 있는 옷</p>
        <ul>
          {[...wornProducts].reverse().map(({ productId, name }) => (
            <li key={productId}>
              <Link className={styles.wornLink} to={createProductDetailPath(productId)}>
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
