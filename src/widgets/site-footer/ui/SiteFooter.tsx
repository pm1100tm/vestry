import { Link } from 'react-router';
import { PRODUCT_CATEGORIES, PRODUCT_CATEGORY_LABELS } from '@/entities/product';
import { createCategoryPath } from '@/shared/config';
import { BrandLogo } from '@/shared/ui';
import styles from './SiteFooter.module.css';

const CREDITS_URL = `${import.meta.env.BASE_URL}avatar/CREDITS.txt`;

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.columns}>
        <div>
          <BrandLogo className={styles.logo} />
          <p className={styles.meaning}>
            Vestry는 라틴어 vestis(옷)와 영어 try(입어 보다)를 합친 이름입니다. 여기서는 사기 전에
            입어 봅니다.
          </p>
        </div>
        <nav aria-label="바닥 메뉴">
          <h2 className={styles.heading}>옷 보기</h2>
          <ul className={styles.links}>
            {PRODUCT_CATEGORIES.map((category) => (
              <li key={category}>
                <Link className={styles.link} to={createCategoryPath(category)}>
                  {PRODUCT_CATEGORY_LABELS[category]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className={styles.heading}>배송과 반품</h2>
          <ul className={styles.facts}>
            <li>오후 2시 전 주문은 당일 출고</li>
            <li>5만원 이상 무료 배송</li>
            <li>받은 날부터 14일 안에 반품</li>
          </ul>
        </div>
      </div>
      <div className={styles.bottom}>
        <p>데모 사이트입니다. 실제로 판매하거나 결제하지 않습니다.</p>
        <a className={styles.link} href={CREDITS_URL} target="_blank" rel="noreferrer">
          3D 모델 저작자 표시
        </a>
      </div>
    </footer>
  );
}
