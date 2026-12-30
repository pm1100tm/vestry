import clsx from 'clsx';
import type { Product, ProductImage, ProductSize } from '@/entities/product';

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

const CELL_CLASS_NAME = 'py-3 pr-3 text-right whitespace-nowrap first:pl-3 first:text-left';
const HEADER_CELL_CLASS_NAME = clsx(CELL_CLASS_NAME, 'border-b-[1.5px] border-ink font-medium');
const BODY_CELL_CLASS_NAME = clsx(CELL_CLASS_NAME, 'border-b border-line');

export function ProductDescription({ product, images, selectedSize }: ProductDescriptionProps) {
  const visibleColumns = MEASUREMENT_COLUMNS.filter(({ key }) =>
    product.sizes.some((size) => size[key] !== undefined),
  );
  const illustrations = images.filter(({ view }) => view === 'worn-angle' || view === 'detail');

  return (
    <section
      className="grid grid-cols-1 gap-[clamp(2.5rem,6vw,5rem)] px-gutter py-section lg:grid-cols-[5fr_7fr]"
      aria-labelledby="description-title"
    >
      <div className="grid content-start gap-5 text-lead leading-[1.75]">
        <h2 id="description-title" className="mb-2 text-title leading-[1.35] font-bold">
          상품 설명
        </h2>
        {product.description.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <div className="grid grid-cols-[3fr_2fr] items-end gap-4">
        {illustrations.map(({ view, url, alternativeText }) => (
          <img
            key={view}
            src={url}
            alt={alternativeText}
            width={960}
            height={1200}
            className="w-full"
            loading="lazy"
          />
        ))}
      </div>
      <div className="col-span-full grid grid-cols-1 gap-x-[clamp(2rem,6vw,5rem)] gap-y-10 lg:grid-cols-[7fr_5fr]">
        <div>
          <h3 className="mb-2.5 text-lead font-bold">완성 치수</h3>
          <div className="overflow-x-auto">
            <table className="w-full tabular-nums">
              <caption className="caption-bottom pt-3 text-left text-small text-ink-muted">
                옷을 펼쳐 잰 전체 둘레입니다. 재는 방법에 따라 1~2cm 차이가 날 수 있습니다. 단위는
                cm입니다.
              </caption>
              <thead>
                <tr>
                  <th scope="col" className={HEADER_CELL_CLASS_NAME}>
                    사이즈
                  </th>
                  {visibleColumns.map(({ key, label }) => (
                    <th key={key} scope="col" className={HEADER_CELL_CLASS_NAME}>
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {product.sizes.map((size) => (
                  <tr
                    key={size.sizeName}
                    className="data-selected:bg-tape data-selected:font-semibold"
                    data-selected={size.sizeName === selectedSize.sizeName || undefined}
                  >
                    <th scope="row" className={BODY_CELL_CLASS_NAME}>
                      {size.sizeName}
                    </th>
                    {visibleColumns.map(({ key }) => (
                      <td key={key} className={BODY_CELL_CLASS_NAME}>
                        {size[key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <h3 className="mb-2.5 text-lead font-bold">소재</h3>
          <p>{product.material}</p>
          <h3 className="mt-7 mb-2.5 text-lead font-bold">세탁과 보관</h3>
          <ul className="grid gap-1.5">
            {product.careInstructions.map((instruction) => (
              <li key={instruction}>{instruction}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
