/**
 * 3D 의류 원본 목록. 모두 MakeHuman 커뮤니티 에셋이며 라이선스는 CC0 또는 CC BY 이다.
 * 저작자 표기는 public/avatar/CREDITS.txt 로 자동 생성된다.
 */
export type GarmentTextureMode =
  /** 원본 색을 제거하고 상품 색상을 입힐 수 있게 명암만 남긴다. */
  | 'tintable'
  /** 원본 무늬와 색을 그대로 쓴다. */
  | 'original';

export type FabricWeave = 'plain' | 'twill';

export interface GarmentSource {
  garmentId: string;
  /** 압축을 푼 에셋 팩 폴더 기준 .mhclo 경로 */
  bindingPath: string;
  diffuseTexture?: string;
  normalTexture?: string;
  /** 노멀맵이 없는 원본에 입힐 직물 결 */
  fabricWeave?: FabricWeave;
  textureMode: GarmentTextureMode;
  author: string;
  license: 'CC0 1.0' | 'CC BY' | 'CC BY 3.0' | 'CC BY 4.0';
  /** 상하의가 한 메시인 원본에서 필요한 부분만 남길 때 쓴다. */
  keepOnly?: 'aboveWaist' | 'belowWaist';
}
