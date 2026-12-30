import clsx from 'clsx';
import { useState } from 'react';
import { Link, NavLink, useLocation, useSearchParams } from 'react-router';
import { useCartItemCount, useCartStore } from '@/entities/cart';
import { PRODUCT_CATEGORIES, PRODUCT_CATEGORY_LABELS } from '@/entities/product';
import { createCategoryPath, ROUTE_PATTERNS } from '@/shared/config';
import { BrandLogo, Icon, SideDrawer } from '@/shared/ui';

const MENU_ITEMS = [
  { category: undefined, label: '전체' },
  ...PRODUCT_CATEGORIES.map((category) => ({
    category,
    label: PRODUCT_CATEGORY_LABELS[category],
  })),
];

interface CategoryMenuProps {
  className?: string;
  linkClassName: string;
  onNavigate?: () => void;
}

function CategoryMenu({ className, linkClassName, onNavigate }: CategoryMenuProps) {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const currentCategory = pathname === ROUTE_PATTERNS.home ? searchParams.get('category') : null;
  return (
    <ul className={className}>
      {MENU_ITEMS.map(({ category, label }) => (
        <li key={label}>
          <Link
            className={clsx(
              'flex items-center hover:tape-underline-2 aria-[current=true]:font-semibold aria-[current=true]:tape-underline-2',
              linkClassName,
            )}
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
    <header className="sticky top-0 z-10 flex h-header items-center gap-[clamp(1rem,4vw,3rem)] bg-surface px-gutter max-md:justify-between">
      <button
        type="button"
        className="relative -ml-2.5 grid size-11 place-items-center md:hidden"
        aria-label="메뉴 열기"
        onClick={() => setIsMenuOpen(true)}
      >
        <Icon name="menu" />
      </button>
      <Link to={ROUTE_PATTERNS.home} className="flex min-h-11 items-center">
        <BrandLogo className="h-7" />
      </Link>
      <nav className="flex-1 max-md:hidden" aria-label="옷 종류">
        <CategoryMenu
          className="flex gap-[clamp(0.25rem,1.5vw,1.25rem)]"
          linkClassName="min-h-11 px-2"
        />
      </nav>
      <div className="-mr-2.5 flex items-center">
        <NavLink
          to={ROUTE_PATTERNS.myPage}
          className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 px-2 hover:tape-underline-2 aria-[current=page]:font-semibold aria-[current=page]:tape-underline-2"
        >
          <Icon name="user" />
          <span className="max-md:sr-only">마이페이지</span>
        </NavLink>
        <button
          type="button"
          className="relative grid size-11 place-items-center"
          aria-label={`장바구니, ${cartItemCount}개 담김`}
          onClick={openCartDrawer}
        >
          <Icon name="bag" />
          {cartItemCount > 0 && (
            <span className="absolute top-0.5 right-0 min-w-5 rounded-full bg-tape px-1 text-center text-xs leading-5 font-semibold">
              {cartItemCount}
            </span>
          )}
        </button>
      </div>
      <SideDrawer title="메뉴" isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)}>
        <nav aria-label="옷 종류">
          <CategoryMenu
            linkClassName="min-h-14 text-lead"
            onNavigate={() => setIsMenuOpen(false)}
          />
        </nav>
      </SideDrawer>
    </header>
  );
}
