import { Link } from 'react-router';
import { createProductDetailPath } from '@/shared/config';
import { Badge } from '@/shared/ui';
import { createProductImageUrl } from '../lib/product-images';
import type { Product, ProductBadge } from '../model/types';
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
    <article className="group relative outline-offset-4 outline-ink has-focus-visible:outline-3">
      <div className="relative mb-3.5 overflow-hidden bg-studio-light">
        <img
          className="w-full"
          src={createProductImageUrl(product.productId, mainColor.colorId, 'front')}
          alt=""
          width={960}
          height={1200}
          loading={isPriority ? 'eager' : 'lazy'}
        />
        <img
          className="absolute inset-0 size-full object-cover opacity-0 group-hover:opacity-100"
          src={createProductImageUrl(product.productId, mainColor.colorId, 'worn-angle')}
          alt=""
          width={960}
          height={1200}
          loading="lazy"
        />
        {product.badge && (
          <span className="absolute top-0 left-0">
            <Badge tone={product.badge === 'sale' ? 'basting' : 'ink'}>
              {BADGE_LABELS[product.badge]}
            </Badge>
          </span>
        )}
      </div>
      <h3 className="font-medium">
        <Link
          className="underline-offset-[0.25em] shadow-none outline-none group-hover:underline after:absolute after:inset-0"
          to={createProductDetailPath(product.productId)}
        >
          {product.name}
        </Link>
      </h3>
      <ProductPrice product={product} />
      <ul className="mt-2 flex gap-1.5" aria-label="색상">
        {product.colors.map(({ colorId, name, hex }) => (
          <li
            key={colorId}
            className="size-3.5 rounded-full border border-ink/25"
            style={{ backgroundColor: hex }}
          >
            <span className="sr-only">{name}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
