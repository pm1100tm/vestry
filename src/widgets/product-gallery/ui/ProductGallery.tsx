import { useState } from 'react';
import type { ProductImage } from '@/entities/product';
import styles from './ProductGallery.module.css';

export function ProductGallery({ images }: { images: ProductImage[] }) {
  const [selectedView, setSelectedView] = useState(images[0].view);
  const selectedImage = images.find(({ view }) => view === selectedView) ?? images[0];

  return (
    <div className={styles.gallery}>
      <img
        className={styles.mainImage}
        src={selectedImage.url}
        alt={selectedImage.alternativeText}
        width={960}
        height={1200}
        fetchPriority="high"
      />
      <ul className={styles.thumbnails}>
        {images.map(({ view, url, alternativeText }) => (
          <li key={view}>
            <button
              type="button"
              className={styles.thumbnail}
              aria-label={`${alternativeText} 사진 보기`}
              aria-current={view === selectedImage.view}
              onClick={() => setSelectedView(view)}
            >
              <img src={url} alt="" width={960} height={1200} className={styles.thumbnailImage} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
