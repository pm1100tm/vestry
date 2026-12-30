export interface ShotRequest {
  productId: string;
  colorId: string;
  view: ShotView;
  hasTransparentBackground?: boolean;
}

/** 상품 상세 갤러리 순서와 같다. */
export const SHOT_VIEWS = ['front', 'worn-front', 'worn-angle', 'back', 'side', 'detail'] as const;
export type ShotView = (typeof SHOT_VIEWS)[number];

export const SHOT_WIDTH = 960;
export const SHOT_HEIGHT = 1200;
