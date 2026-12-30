/**
 * 모든 상품의 색상별 사진과 광고 배너용 누끼 이미지를 만든다. (Google Chrome 필요)
 *
 *   npm run assets:photos              전체
 *   npm run assets:photos belted-coat  일부 상품만
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { createServer } from 'vite';
import { SHOT_VIEWS, type ShotRequest } from './shot-list.ts';

/** studio-renderer.ts 가 페이지에 등록하는 함수 */
interface StudioPage {
  renderProductShot: (request: ShotRequest) => Promise<string>;
}

const OUTPUT_DIRECTORY = 'public/images';
const PHOTO_QUALITY = 82;

const requestedProductIds = process.argv.slice(2);
const products = JSON.parse(readFileSync('public/api/products.json', 'utf8')) as Array<{
  productId: string;
  colors: Array<{ colorId: string }>;
}>;

const PROMOTION_CUTOUTS: Array<ShotRequest & { fileName: string }> = [
  { fileName: 'winter-coat', productId: 'belted-coat', colorId: 'ink', view: 'side' },
  { fileName: 'knit', productId: 'cable-turtleneck', colorId: 'oatmeal', view: 'front' },
];

interface PlannedShot {
  request: ShotRequest;
  outputPath: string;
}

const productShots: PlannedShot[] = products
  .filter(
    ({ productId }) => requestedProductIds.length === 0 || requestedProductIds.includes(productId),
  )
  .flatMap(({ productId, colors }) =>
    colors.flatMap(({ colorId }) =>
      SHOT_VIEWS.map((view) => ({
        request: { productId, colorId, view },
        outputPath: join(OUTPUT_DIRECTORY, 'products', productId, colorId, `${view}.webp`),
      })),
    ),
  );
const promotionShots: PlannedShot[] = PROMOTION_CUTOUTS.map(({ fileName, ...request }) => ({
  request: { ...request, hasTransparentBackground: true },
  outputPath: join(OUTPUT_DIRECTORY, 'promotions', `${fileName}.webp`),
}));
const shots = requestedProductIds.length > 0 ? productShots : [...productShots, ...promotionShots];

const server = await createServer({ server: { port: 5198, strictPort: true }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'],
});

try {
  const page = await browser.newPage();
  page.on('pageerror', (error) => console.error('렌더러 오류:', error.message));
  await page.goto('http://localhost:5198/tools/product-images/index.html');
  await page.waitForFunction(() => 'renderProductShot' in globalThis, null, { timeout: 60_000 });

  for (const { request, outputPath } of shots) {
    const dataUrl = await page.evaluate(
      (shotRequest) => (globalThis as unknown as StudioPage).renderProductShot(shotRequest),
      request,
    );
    mkdirSync(dirname(outputPath), { recursive: true });
    const image = sharp(Buffer.from(dataUrl.split(',')[1], 'base64'));
    await (request.hasTransparentBackground ? image.trim() : image)
      .webp({ quality: PHOTO_QUALITY })
      .toFile(outputPath);
  }
  console.log(`사진 ${shots.length}장 저장 완료: ${OUTPUT_DIRECTORY}`);
} finally {
  await browser.close();
  await server.close();
}
