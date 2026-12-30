import { NavLink, Outlet } from 'react-router';
import { ROUTE_PATTERNS } from '@/shared/config';

const MY_PAGE_MENU = [
  { path: ROUTE_PATTERNS.myPage, label: '신상정보' },
  { path: ROUTE_PATTERNS.myBodyPresets, label: '신체정보 프리셋' },
  { path: ROUTE_PATTERNS.myAddresses, label: '주소록' },
  { path: ROUTE_PATTERNS.myPurchases, label: '구매내역' },
];

export function MyPageLayout() {
  return (
    <main className="mx-auto grid min-h-[70svh] max-w-360 grid-cols-1 content-start gap-x-[clamp(2rem,5vw,5rem)] gap-y-6 px-gutter pt-[clamp(1.5rem,3vw,2.5rem)] pb-section md:grid-cols-[12rem_minmax(0,1fr)]">
      <h1 className="col-span-full text-title leading-tight font-bold">마이페이지</h1>
      <nav aria-label="마이페이지 메뉴">
        <ul className="-mx-2 flex flex-wrap gap-x-1 md:grid">
          {MY_PAGE_MENU.map(({ path, label }) => (
            <li key={path}>
              <NavLink
                className="inline-flex min-h-11 items-center px-2 whitespace-nowrap text-ink-muted hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink aria-[current=page]:tape-underline-3"
                to={path}
                end
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <Outlet />
    </main>
  );
}
