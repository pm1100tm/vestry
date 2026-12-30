import { useQuery } from '@tanstack/react-query';
import { lazy, Suspense } from 'react';
import { Link } from 'react-router';
import { useBodyProfileStore, type BodyGender } from '@/entities/body-profile';
import { productListQueryOptions } from '@/entities/product';
import { GenderSelector, MeasurementSlider } from '@/features/edit-body-measurements';
import { createProductDetailPath, FITTING_ROOM_SECTION_ID } from '@/shared/config';
import { ButtonLink, ErrorBoundary } from '@/shared/ui';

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
    <section className="relative grid grid-cols-1 overflow-hidden bg-studio md:h-[min(100svh-var(--spacing-header),54rem)] md:min-h-152 md:grid-cols-[minmax(20rem,5fr)_7fr] md:bg-[linear-gradient(to_bottom,var(--color-studio)_0_84%,#c3c8ca_84.1%,var(--color-studio)_100%)]">
      <div className="z-1 grid content-center justify-items-start gap-4.5 px-gutter pt-5 pb-8 md:gap-6 md:py-0 md:pr-0">
        <h1 className="text-[clamp(2.75rem,1.2rem+6vw,4.5rem)] leading-[1.06] font-extrabold tracking-[-0.03em] whitespace-nowrap lg:text-[clamp(3rem,1.4rem+5.2vw,6.25rem)]">
          사기 전에
          <br />
          입어보세요
        </h1>
        <p className="max-w-108 text-lead">
          키와 몸무게를 맞추면 마네킹이 내 체형으로 바뀝니다. 옆에 선 줄자를 위아래로 밀어 보세요.
        </p>
        <div className="grid w-full gap-4 md:max-w-88">
          <GenderSelector />
          <MeasurementSlider measurementName="weightKg" />
        </div>
        <ButtonLink
          size="large"
          className="max-md:w-full"
          to={`${createProductDetailPath(mainLook.productId)}#${FITTING_ROOM_SECTION_ID}`}
        >
          이 옷, 내 치수로 입어보기
        </ButtonLink>
      </div>
      <div className="relative max-md:-order-1 max-md:h-[min(62svh,30rem)]">
        <ErrorBoundary
          fallback={
            <p className="absolute inset-0 grid place-content-center text-ink-muted">
              이 브라우저에서는 3D 마네킹을 표시할 수 없습니다.
            </p>
          }
        >
          <Suspense
            fallback={
              <p className="absolute inset-0 grid place-content-center text-ink-muted">
                마네킹을 세우는 중
              </p>
            }
          >
            <HeroMannequinStage looks={looks} wornProducts={wornProducts} />
          </Suspense>
        </ErrorBoundary>
      </div>
      <div className="absolute top-4 left-gutter max-w-32 text-small md:top-auto md:right-gutter md:bottom-6 md:left-auto md:max-w-none md:text-right">
        <p>입고 있는 옷</p>
        <ul>
          {[...wornProducts].reverse().map(({ productId, name }) => (
            <li key={productId}>
              <Link
                className="inline-block py-0.5 font-semibold underline underline-offset-[0.25em]"
                to={createProductDetailPath(productId)}
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
