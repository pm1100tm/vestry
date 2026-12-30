import { Link } from 'react-router';
import { createCategoryPath, PRODUCT_LIST_SECTION_ID } from '@/shared/config';
import styles from './PromotionBanners.module.css';

const PROMOTION_IMAGE_BASE_URL = `${import.meta.env.BASE_URL}images/promotions`;

export function PromotionBanners() {
  return (
    <section className={styles.banners} aria-label="진행 중인 행사">
      <Link className={styles.outerwear} to={createCategoryPath('outer')}>
        <div className={styles.copy}>
          <h2 className={styles.outerwearTitle}>
            겨울 아우터
            <br />
            최대 30% 할인
          </h2>
          <p>벨티드 울 코트와 필드 재킷을 1월 10일까지 낮은 가격에 만나보세요.</p>
          <span className={styles.linkText}>아우터 보기</span>
        </div>
        <img
          className={styles.coatImage}
          src={`${PROMOTION_IMAGE_BASE_URL}/winter-coat.webp`}
          alt=""
          loading="lazy"
        />
      </Link>
      <Link className={styles.newArrivals} to={`/?sort=newest#${PRODUCT_LIST_SECTION_ID}`}>
        <div className={styles.copy}>
          <h2 className={styles.newArrivalsTitle}>12월에 들어온 옷</h2>
          <p>케이블 니트부터 트위드 원피스까지</p>
          <span className={styles.linkText}>새 옷 보기</span>
        </div>
        <img
          className={styles.knitImage}
          src={`${PROMOTION_IMAGE_BASE_URL}/knit.webp`}
          alt=""
          loading="lazy"
        />
      </Link>
      <div className={styles.freeReturn}>
        <h2 className={styles.freeReturnTitle}>첫 구매는 반품비 0원</h2>
        <p>3D로 입어 본 모습과 다르면 받은 날부터 14일 안에 돌려보내세요.</p>
      </div>
    </section>
  );
}
