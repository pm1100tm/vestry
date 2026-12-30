/**
 * 피팅룸과 같은 엔진으로 상품 사진을 렌더링하는 페이지.
 * capture-product-images.ts 가 헤드리스 Chrome 으로 열어 window.renderProductShot 을 호출한다.
 */
import {
  Box3,
  Color,
  Group,
  Mesh,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { fetchBodyModel, fetchGarmentAsset } from '@/entities/mannequin/api/mannequin-assets';
import { dressMannequin } from '@/entities/mannequin/lib/dress-mannequin';
import {
  createBodyGeometry,
  createGarmentGeometry,
} from '@/entities/mannequin/lib/mannequin-geometry';
import { solveBodyShape } from '@/entities/mannequin/lib/solve-body-shape';
import {
  createGarmentMaterial,
  createMannequinMaterial,
  createStudioEnvironment,
  createStudioLights,
  STUDIO_ENVIRONMENT_INTENSITY,
} from '@/entities/mannequin/lib/studio-look';
import type { MannequinMeasurements } from '@/entities/mannequin';
import type { Product } from '@/entities/product';
import { SHOT_HEIGHT, SHOT_WIDTH, type ShotRequest, type ShotView } from './shot-list';

const STUDIO_BACKDROP = '#e3e6e7';
const FIELD_OF_VIEW_DEGREES = 18;
const LAYER_ORDER: Record<Product['category'], number> = {
  bottom: 0,
  dress: 1,
  set: 1,
  top: 1,
  outer: 2,
};

const MODEL_MEASUREMENTS: Record<'female' | 'male', MannequinMeasurements> = {
  female: {
    gender: 'female',
    heightCm: 168,
    weightKg: 53,
    chestCm: null,
    waistCm: null,
    hipsCm: null,
  },
  male: { gender: 'male', heightCm: 182, weightKg: 72, chestCm: null, waistCm: null, hipsCm: null },
};

interface ViewSetup {
  azimuthDegrees: number;
  /** 옷만 찍을지, 마네킹에 입혀 찍을지 */
  isWorn: boolean;
  /** 옷 크기를 기준으로 한 화면 여백 배율. 1보다 작으면 확대 */
  framing: number;
  /** 옷 높이의 어느 지점을 화면 가운데에 둘지 (0 밑단 ~ 1 목선) */
  focusHeight: number;
}

const VIEW_SETUPS: Record<ShotView, ViewSetup> = {
  front: { azimuthDegrees: 0, isWorn: false, framing: 1.16, focusHeight: 0.5 },
  'worn-front': { azimuthDegrees: -14, isWorn: true, framing: 1.1, focusHeight: 0.5 },
  'worn-angle': { azimuthDegrees: 38, isWorn: true, framing: 1.45, focusHeight: 0.55 },
  back: { azimuthDegrees: 180, isWorn: false, framing: 1.16, focusHeight: 0.5 },
  side: { azimuthDegrees: 58, isWorn: false, framing: 1.16, focusHeight: 0.5 },
  detail: { azimuthDegrees: 16, isWorn: false, framing: 0.42, focusHeight: 0.86 },
};

const renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.toneMapping = NeutralToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = PCFShadowMap;
renderer.setSize(SHOT_WIDTH, SHOT_HEIGHT);
document.body.append(renderer.domElement);

const environment = createStudioEnvironment(renderer);
const bodyModel = await fetchBodyModel();
const products = (await (await fetch('/api/products.json')).json()) as Product[];
const findProduct = (productId: string) => {
  const product = products.find((candidate) => candidate.productId === productId);
  if (!product) throw new Error(`상품을 찾을 수 없습니다: ${productId}`);
  return product;
};

function frameCamera(
  garmentBounds: Box3,
  sceneBounds: Box3,
  setup: ViewSetup,
  isFullBody: boolean,
) {
  const bounds = isFullBody ? sceneBounds : garmentBounds;
  const size = bounds.getSize(new Vector3());
  const visibleWidth = Math.hypot(
    size.x * Math.cos((setup.azimuthDegrees * Math.PI) / 180),
    size.z * Math.sin((setup.azimuthDegrees * Math.PI) / 180),
  );
  const aspect = SHOT_WIDTH / SHOT_HEIGHT;
  const visibleHeight = Math.max(size.y, visibleWidth / aspect) * setup.framing;
  const distance = visibleHeight / 2 / Math.tan(((FIELD_OF_VIEW_DEGREES / 2) * Math.PI) / 180);
  const focus = new Vector3(
    0,
    bounds.min.y + size.y * setup.focusHeight,
    (bounds.min.z + bounds.max.z) / 2,
  );
  const azimuth = (setup.azimuthDegrees * Math.PI) / 180;
  const camera = new PerspectiveCamera(FIELD_OF_VIEW_DEGREES, aspect, 0.1, 50);
  camera.position.set(
    focus.x + Math.sin(azimuth) * distance,
    focus.y + visibleHeight * 0.04,
    focus.z + Math.cos(azimuth) * distance,
  );
  camera.lookAt(focus);
  return camera;
}

async function renderProductShot({
  productId,
  colorId,
  view,
  hasTransparentBackground,
}: ShotRequest) {
  const product = findProduct(productId);
  const setup = VIEW_SETUPS[view];
  const measurements = MODEL_MEASUREMENTS[product.targetGender === 'female' ? 'female' : 'male'];
  const outfit = [product, ...(setup.isWorn ? product.pairedProductIds.map(findProduct) : [])].sort(
    (a, b) => LAYER_ORDER[a.category] - LAYER_ORDER[b.category],
  );

  const bodyShape = solveBodyShape(bodyModel, measurements);
  const assets = await Promise.all(
    outfit.map(({ garment }) => fetchGarmentAsset(garment.garmentId)),
  );
  const { bodyPositions, fittedGarments } = dressMannequin(
    bodyModel,
    bodyShape,
    outfit.map((item, index) => ({
      garment: assets[index].model,
      sizeSpec: item.sizes.find(({ sizeName }) => sizeName === 'M') ?? item.sizes[0],
      drape: item.garment.drape,
    })),
  );

  const scene = new Scene();
  scene.background = hasTransparentBackground ? null : new Color(STUDIO_BACKDROP);
  scene.environment = environment;
  scene.environmentIntensity = STUDIO_ENVIRONMENT_INTENSITY;
  const lights = createStudioLights();
  lights.rotation.y = (setup.azimuthDegrees * Math.PI) / 180;
  scene.add(lights);

  const figure = new Group();
  figure.position.y = -bodyShape.floorHeight;
  scene.add(figure);
  if (setup.isWorn) {
    figure.add(new Mesh(createBodyGeometry(bodyModel, bodyPositions), createMannequinMaterial()));
  }
  let productMesh: Mesh | null = null;
  fittedGarments.forEach((fitted, index) => {
    const item = outfit[index];
    const color =
      (item === product && item.colors.find((c) => c.colorId === colorId)) || item.colors[0];
    const mesh = new Mesh(
      createGarmentGeometry(fitted),
      createGarmentMaterial(assets[index].model, assets[index].textures, color.hex),
    );
    figure.add(mesh);
    if (item === product) productMesh = mesh;
  });
  figure.traverse((object) => {
    object.castShadow = true;
    object.receiveShadow = true;
  });
  figure.updateMatrixWorld(true);

  const camera = frameCamera(
    new Box3().setFromObject(productMesh!, true),
    new Box3().setFromObject(figure, true),
    setup,
    view === 'worn-front',
  );
  renderer.render(scene, camera);
  figure.traverse((object) => {
    if (object instanceof Mesh) {
      object.geometry.dispose();
      object.material.dispose();
    }
  });
  return renderer.domElement.toDataURL('image/png');
}

declare global {
  interface Window {
    renderProductShot?: typeof renderProductShot;
  }
}
window.renderProductShot = renderProductShot;
