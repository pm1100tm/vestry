import clsx from 'clsx';
import { Link } from 'react-router';
import { createCategoryPath, PRODUCT_LIST_SECTION_ID } from '@/shared/config';

const PROMOTION_IMAGE_BASE_URL = `${import.meta.env.BASE_URL}images/promotions`;

const COPY_CLASS_NAME =
  'z-1 grid max-w-84 content-start justify-items-start gap-3 p-[clamp(1.5rem,3vw,2.5rem)]';

export function PromotionBanners() {
  return (
    <section
      className="grid grid-cols-1 gap-4 px-gutter pt-[clamp(1rem,3vw,2.5rem)] lg:grid-cols-[7fr_5fr]"
      aria-label="진행 중인 행사"
    >
      <Link
        className="group relative flex min-h-100 overflow-hidden bg-tape lg:row-span-2 lg:min-h-124"
        to={createCategoryPath('outer')}
      >
        <div className={clsx(COPY_CLASS_NAME, 'max-xs:max-w-58')}>
          <h2 className="text-[clamp(2.25rem,1.2rem+2.6vw,3.75rem)] leading-[1.12] font-extrabold tracking-[-0.02em] whitespace-nowrap">
            겨울 아우터
            <br />
            최대 30% 할인
          </h2>
          <p>벨티드 울 코트와 필드 재킷을 1월 10일까지 낮은 가격에 만나보세요.</p>
          <span className="mt-1 font-semibold underline decoration-2 underline-offset-[0.35em] group-hover:decoration-4">
            아우터 보기
          </span>
        </div>
        <img
          className="absolute top-[8%] right-[7%] h-[112%] max-w-none max-xs:top-[34%] max-xs:right-[-6%] max-xs:h-full"
          src={`${PROMOTION_IMAGE_BASE_URL}/winter-coat.webp`}
          alt=""
          loading="lazy"
        />
      </Link>
      <Link
        className="group relative flex min-h-76 overflow-hidden bg-ink text-surface"
        to={`/?sort=newest#${PRODUCT_LIST_SECTION_ID}`}
      >
        <div className={COPY_CLASS_NAME}>
          <h2 className="text-title leading-tight font-bold">12월에 들어온 옷</h2>
          <p>케이블 니트부터 트위드 원피스까지</p>
          <span className="mt-1 font-semibold underline decoration-2 underline-offset-[0.35em] group-hover:decoration-4">
            새 옷 보기
          </span>
        </div>
        <img
          className="absolute right-[-9%] bottom-[-24%] w-[52%] max-w-80"
          src={`${PROMOTION_IMAGE_BASE_URL}/knit.webp`}
          alt=""
          loading="lazy"
        />
      </Link>
      <div className="bg-studio-light p-[clamp(1.5rem,3vw,2.5rem)]">
        <h2 className="mb-1.5 text-title leading-tight font-bold">첫 구매는 반품비 0원</h2>
        <p>3D로 입어 본 모습과 다르면 받은 날부터 14일 안에 돌려보내세요.</p>
      </div>
    </section>
  );
}
