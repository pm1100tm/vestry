import { Link } from 'react-router';
import { PRODUCT_CATEGORIES, PRODUCT_CATEGORY_LABELS } from '@/entities/product';
import { createCategoryPath } from '@/shared/config';
import { BrandLogo } from '@/shared/ui';

const CREDITS_URL = `${import.meta.env.BASE_URL}avatar/CREDITS.txt`;

export function SiteFooter() {
  return (
    <footer className="bg-ink px-gutter pt-[clamp(2.5rem,6vw,4.5rem)] pb-8 text-studio-light">
      <div className="grid grid-cols-2 gap-x-[clamp(2rem,6vw,6rem)] gap-y-10 md:grid-cols-[2fr_1fr_1fr]">
        <div className="max-md:col-span-full">
          <BrandLogo className="mb-5 h-10 text-surface" />
          <p className="max-w-104">
            Vestry는 라틴어 vestis(옷)와 영어 try(입어 보다)를 합친 이름입니다. 여기서는 사기 전에
            입어 봅니다.
          </p>
        </div>
        <nav aria-label="바닥 메뉴">
          <h2 className="mb-2 font-bold text-surface">옷 보기</h2>
          <ul>
            {PRODUCT_CATEGORIES.map((category) => (
              <li key={category}>
                <Link
                  className="inline-block py-1 underline-offset-[0.25em] outline-tape hover:underline"
                  to={createCategoryPath(category)}
                >
                  {PRODUCT_CATEGORY_LABELS[category]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-2 font-bold text-surface">배송과 반품</h2>
          <ul className="grid gap-2 pt-1">
            <li>오후 2시 전 주문은 당일 출고</li>
            <li>5만원 이상 무료 배송</li>
            <li>받은 날부터 14일 안에 반품</li>
          </ul>
        </div>
      </div>
      <div className="mt-[clamp(2.5rem,6vw,4rem)] flex flex-wrap justify-between gap-x-8 gap-y-2 text-small">
        <p>데모 사이트입니다. 실제로 판매하거나 결제하지 않습니다.</p>
        <a
          className="inline-block py-1 underline-offset-[0.25em] outline-tape hover:underline"
          href={CREDITS_URL}
          target="_blank"
          rel="noreferrer"
        >
          3D 모델 저작자 표시
        </a>
      </div>
    </footer>
  );
}
