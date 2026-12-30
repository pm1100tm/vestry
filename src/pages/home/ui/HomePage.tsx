import { useDocumentTitle } from '@/shared/lib/react-hooks';
import { HeroFittingStage } from '@/widgets/hero-fitting-stage';
import { ProductCatalog } from '@/widgets/product-catalog';
import { PromotionBanners } from '@/widgets/promotion-banners';

export function HomePage() {
  useDocumentTitle();
  return (
    <main>
      <HeroFittingStage />
      <PromotionBanners />
      <ProductCatalog />
    </main>
  );
}
