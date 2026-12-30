import { createBrowserRouter } from 'react-router';
import { HomePage } from '@/pages/home';
import { NotFoundPage } from '@/pages/not-found';
import { ProductDetailPage } from '@/pages/product-detail';
import { ROUTE_PATTERNS } from '@/shared/config';
import { ShopLayout } from '../layouts/ShopLayout';

export const appRouter = createBrowserRouter([
  {
    element: <ShopLayout />,
    children: [
      { path: ROUTE_PATTERNS.home, element: <HomePage /> },
      { path: ROUTE_PATTERNS.productDetail, element: <ProductDetailPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
