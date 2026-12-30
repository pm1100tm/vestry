import { Link } from 'react-router';
import { createProductDetailPath } from '@/shared/config';
import { Badge } from '@/shared/ui';
import { createProductImageUrl } from '../lib/product-images';
import type { Product, ProductBadge } from '../model/types';
import styles from './ProductCard.module.css';
import { ProductPrice } from './ProductPrice';

const BADGE_LABELS: Record<ProductBadge, string> = { new: '신상품', sale: '할인' };

interface ProductCardProps {
  product: Product;
  /** 첫 화면에 바로 보이는 카드는 이미지를 미루지 않는다. */
  isPriority?: boolean;
}

export function ProductCard({ product, isPriority = false }: ProductCardProps) {
  const [mainColor] = product.colors;
  return (
    <article className={styles.card}>
      <div className={styles.photoFrame}>
        <img
          className={styles.photo}
          src={createProductImageUrl(product.productId, mainColor.colorId, 'front')}
          alt=""
          width={960}
          height={1200}
          loading={isPriority ? 'eager' : 'lazy'}
        />
        <img
          className={styles.wornPhoto}
          src={createProductImageUrl(product.productId, mainColor.colorId, 'worn-angle')}
          alt=""
          width={960}
          height={1200}
          loading="lazy"
        />
        {product.badge && (
          <span className={styles.badge}>
            <Badge tone={product.badge === 'sale' ? 'basting' : 'ink'}>
              {BADGE_LABELS[product.badge]}
            </Badge>
          </span>
        )}
      </div>
      <h3 className={styles.name}>
        <Link className={styles.link} to={createProductDetailPath(product.productId)}>
          {product.name}
        </Link>
      </h3>
      <ProductPrice product={product} />
      <ul className={styles.colors} aria-label="색상">
        {product.colors.map(({ colorId, name, hex }) => (
          <li key={colorId} className={styles.color} style={{ backgroundColor: hex }}>
            <span className={styles.colorName}>{name}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
