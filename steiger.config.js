import fsd from '@feature-sliced/steiger-plugin';
import { defineConfig } from 'steiger';

export default defineConfig([
  ...fsd.configs.recommended,
  {
    rules: {
      // 페이지를 화면 블록(widgets)과 사용자 동작(features) 단위로 나누기로 했으므로,
      // 지금 한 곳에서만 쓰더라도 합치지 않는다.
      'fsd/insignificant-slice': 'off',
    },
  },
]);
