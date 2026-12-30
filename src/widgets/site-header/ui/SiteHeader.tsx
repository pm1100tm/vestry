import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { useCartItemCount, useCartStore } from '@/entities/cart';
import { PRODUCT_CATEGORIES, PRODUCT_CATEGORY_LABELS } from '@/entities/product';
import { createCategoryPath, ROUTE_PATTERNS } from '@/shared/config';
import { BrandLogo, Icon, SideDrawer } from '@/shared/ui';
import styles from './SiteHeader.module.css';

const MENU_ITEMS = [
  { category: undefined, label: '전체' },
  ...PRODUCT_CATEGORIES.map((category) => ({
    category,
    label: PRODUCT_CATEGORY_LABELS[category],
  })),
];

function CategoryMenu({ className, onNavigate }: { className: string; onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const currentCategory = pathname === ROUTE_PATTERNS.home ? searchParams.get('category') : null;
  return (
    <ul className={className}>
      {MENU_ITEMS.map(({ category, label }) => (
        <li key={label}>
          <Link
            className={styles.menuLink}
            to={createCategoryPath(category)}
            aria-current={category && category === currentCategory ? 'true' : undefined}
            onClick={onNavigate}
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const cartItemCount = useCartItemCount();
  const openCartDrawer = useCartStore((state) => state.openCartDrawer);

  return (
    <header className={styles.header}>
      <button
        type="button"
        className={styles.menuButton}
        aria-label="메뉴 열기"
        onClick={() => setIsMenuOpen(true)}
      >
        <Icon name="menu" />
      </button>
      <Link to={ROUTE_PATTERNS.home} className={styles.homeLink}>
        <BrandLogo className={styles.logo} />
      </Link>
      <nav className={styles.navigation} aria-label="옷 종류">
        <CategoryMenu className={styles.menu} />
      </nav>
      <button
        type="button"
        className={styles.cartButton}
        aria-label={`장바구니, ${cartItemCount}개 담김`}
        onClick={openCartDrawer}
      >
        <Icon name="bag" />
        {cartItemCount > 0 && <span className={styles.cartCount}>{cartItemCount}</span>}
      </button>
      <SideDrawer title="메뉴" isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)}>
        <nav aria-label="옷 종류">
          <CategoryMenu className={styles.drawerMenu} onNavigate={() => setIsMenuOpen(false)} />
        </nav>
      </SideDrawer>
    </header>
  );
}
