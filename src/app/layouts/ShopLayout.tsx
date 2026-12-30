import { Outlet, ScrollRestoration } from 'react-router';
import { CartDrawer } from '@/widgets/cart-drawer';
import { SiteFooter } from '@/widgets/site-footer';
import { SiteHeader } from '@/widgets/site-header';

export function ShopLayout() {
  return (
    <>
      <SiteHeader />
      <Outlet />
      <SiteFooter />
      <CartDrawer />
      <ScrollRestoration />
    </>
  );
}
