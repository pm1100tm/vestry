import { createBodyModel } from '../lib/create-body-model';
import { createGarmentModel } from '../lib/create-garment-model';
import { loadGarmentTextures, type GarmentTextures } from '../lib/studio-look';
import type { BodyModel, GarmentModel } from '../model/types';

const AVATAR_ASSET_BASE_URL = `${import.meta.env.BASE_URL}avatar`;

async function fetchBinary(url: string): Promise<ArrayBuffer> {
  const response = await fetch(url);
  // 개발 서버는 없는 파일에도 index.html 을 200 으로 돌려주므로 형식까지 확인한다.
  if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
    throw new Error(`3D 파일을 불러오지 못했습니다: ${url} (${response.status})`);
  }
  return response.arrayBuffer();
}

export async function fetchBodyModel(): Promise<BodyModel> {
  return createBodyModel(await fetchBinary(`${AVATAR_ASSET_BASE_URL}/body.bin`));
}

export interface GarmentAsset {
  model: GarmentModel;
  textures: GarmentTextures;
}

export async function fetchGarmentAsset(garmentId: string): Promise<GarmentAsset> {
  const garmentBaseUrl = `${AVATAR_ASSET_BASE_URL}/garments/${garmentId}`;
  const model = createGarmentModel(await fetchBinary(`${garmentBaseUrl}.bin`), garmentBaseUrl);
  return { model, textures: await loadGarmentTextures(model) };
}
