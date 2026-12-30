import { useState } from 'react';
import type { ProductImage } from '@/entities/product';

export function ProductGallery({ images }: { images: ProductImage[] }) {
  const [selectedView, setSelectedView] = useState(images[0].view);
  const selectedImage = images.find(({ view }) => view === selectedView) ?? images[0];

  return (
    <div className="grid grid-cols-1 items-start gap-3 max-md:-mx-gutter md:grid-cols-[5rem_1fr]">
      <img
        className="w-full bg-studio-light md:col-start-2 md:row-start-1"
        src={selectedImage.url}
        alt={selectedImage.alternativeText}
        width={960}
        height={1200}
        fetchPriority="high"
      />
      <ul className="grid grid-cols-6 gap-2 max-md:px-gutter md:col-start-1 md:row-start-1 md:grid-cols-1">
        {images.map(({ view, url, alternativeText }) => (
          <li key={view}>
            <button
              type="button"
              className="relative block w-full bg-studio-light after:absolute after:inset-0 after:border-ink aria-[current=true]:after:border-[2.5px]"
              aria-label={`${alternativeText} 사진 보기`}
              aria-current={view === selectedImage.view}
              onClick={() => setSelectedView(view)}
            >
              <img src={url} alt="" width={960} height={1200} className="w-full" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
