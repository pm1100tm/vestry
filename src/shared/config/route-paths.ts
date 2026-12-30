export const PRODUCT_LIST_SECTION_ID = 'products';
export const FITTING_ROOM_SECTION_ID = 'fitting-room';

export const ROUTE_PATTERNS = {
  home: '/',
  productDetail: '/products/:productId',
  myPage: '/mypage',
  myBodyPresets: '/mypage/body-presets',
  myAddresses: '/mypage/addresses',
  myPurchases: '/mypage/purchases',
} as const;

export const createProductDetailPath = (productId: string) => `/products/${productId}`;

export const createCategoryPath = (category?: string) =>
  `${category ? `/?category=${category}` : '/'}#${PRODUCT_LIST_SECTION_ID}`;
