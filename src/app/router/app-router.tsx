import { createBrowserRouter } from 'react-router';
import { HomePage } from '@/pages/home';
import {
  MyAddressesPage,
  MyBodyPresetsPage,
  MyPageLayout,
  MyProfilePage,
  MyPurchasesPage,
} from '@/pages/my-page';
import { NotFoundPage } from '@/pages/not-found';
import { ProductDetailPage } from '@/pages/product-detail';
import { ROUTE_PATTERNS } from '@/shared/config';
import { ShopLayout } from '../layouts/ShopLayout';
import { assignHistoryEntryKey } from './assign-history-entry-key';

assignHistoryEntryKey();

export const appRouter = createBrowserRouter([
  {
    element: <ShopLayout />,
    children: [
      { path: ROUTE_PATTERNS.home, element: <HomePage /> },
      { path: ROUTE_PATTERNS.productDetail, element: <ProductDetailPage /> },
      {
        path: ROUTE_PATTERNS.myPage,
        element: <MyPageLayout />,
        children: [
          { index: true, element: <MyProfilePage /> },
          { path: ROUTE_PATTERNS.myBodyPresets, element: <MyBodyPresetsPage /> },
          { path: ROUTE_PATTERNS.myAddresses, element: <MyAddressesPage /> },
          { path: ROUTE_PATTERNS.myPurchases, element: <MyPurchasesPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
