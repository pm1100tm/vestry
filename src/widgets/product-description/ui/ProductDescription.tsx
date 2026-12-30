import type { Product, ProductImage, ProductSize } from '@/entities/product';
import styles from './ProductDescription.module.css';

interface ProductDescriptionProps {
  product: Product;
  images: ProductImage[];
  selectedSize: ProductSize;
}

const MEASUREMENT_COLUMNS = [
  { key: 'chestCm', label: '가슴둘레' },
  { key: 'waistCm', label: '허리둘레' },
  { key: 'hipsCm', label: '엉덩이둘레' },
  { key: 'lengthCm', label: '총장' },
] as const;

export function ProductDescription({ product, images, selectedSize }: ProductDescriptionProps) {
  const visibleColumns = MEASUREMENT_COLUMNS.filter(({ key }) =>
    product.sizes.some((size) => size[key] !== undefined),
  );
  const illustrations = images.filter(({ view }) => view === 'worn-angle' || view === 'detail');

  return (
    <section className={styles.description} aria-labelledby="description-title">
      <div className={styles.story}>
        <h2 id="description-title" className={styles.title}>
          상품 설명
        </h2>
        {product.description.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <div className={styles.illustrations}>
        {illustrations.map(({ view, url, alternativeText }) => (
          <img
            key={view}
            src={url}
            alt={alternativeText}
            width={960}
            height={1200}
            loading="lazy"
          />
        ))}
      </div>
      <div className={styles.details}>
        <div>
          <h3 className={styles.subtitle}>완성 치수</h3>
          <div className={styles.tableScroller}>
            <table className={styles.sizeTable}>
              <caption className={styles.caption}>
                옷을 펼쳐 잰 전체 둘레입니다. 재는 방법에 따라 1~2cm 차이가 날 수 있습니다. 단위는
                cm입니다.
              </caption>
              <thead>
                <tr>
                  <th scope="col">사이즈</th>
                  {visibleColumns.map(({ key, label }) => (
                    <th key={key} scope="col">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {product.sizes.map((size) => (
                  <tr
                    key={size.sizeName}
                    data-selected={size.sizeName === selectedSize.sizeName || undefined}
                  >
                    <th scope="row">{size.sizeName}</th>
                    {visibleColumns.map(({ key }) => (
                      <td key={key}>{size[key]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <h3 className={styles.subtitle}>소재</h3>
          <p>{product.material}</p>
          <h3 className={styles.subtitle}>세탁과 보관</h3>
          <ul className={styles.careList}>
            {product.careInstructions.map((instruction) => (
              <li key={instruction}>{instruction}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
