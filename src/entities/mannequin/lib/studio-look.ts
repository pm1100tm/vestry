import {
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PMREMGenerator,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  type Texture,
  type WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { GarmentModel } from '../model/types';

/**
 * 피팅룸과 상품 사진이 같은 재질과 조명을 쓰도록 한곳에 모았다.
 * 화면에서 입혀 본 옷과 상품 사진의 색이 달라지지 않아야 한다.
 */
const MANNEQUIN_GREY = '#8b8e91';
const TEXTURE_ANISOTROPY = 8;
const SHADOW_MAP_SIZE = 2048;

export const STUDIO_ENVIRONMENT_INTENSITY = 0.42;

export interface GarmentTextures {
  colorTexture: Texture | null;
  normalTexture: Texture | null;
}

export async function loadGarmentTextures(garment: GarmentModel): Promise<GarmentTextures> {
  const textureLoader = new TextureLoader();
  const loadTiledTexture = async (url: string | null) => {
    if (!url) return null;
    const texture = await textureLoader.loadAsync(url);
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.anisotropy = TEXTURE_ANISOTROPY;
    return texture;
  };
  const [colorTexture, normalTexture] = await Promise.all([
    loadTiledTexture(garment.colorTextureUrl),
    loadTiledTexture(garment.normalTextureUrl),
  ]);
  if (colorTexture) colorTexture.colorSpace = SRGBColorSpace;
  return { colorTexture, normalTexture };
}

export function createMannequinMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({ color: MANNEQUIN_GREY, roughness: 0.58, metalness: 0 });
}

export function createGarmentMaterial(
  garment: GarmentModel,
  textures: GarmentTextures,
  colorHex: string,
): MeshPhysicalMaterial {
  const baseColor = new Color(garment.isTintable ? colorHex : '#ffffff');
  return new MeshPhysicalMaterial({
    color: baseColor,
    map: textures.colorTexture,
    normalMap: textures.normalTexture,
    normalScale: new Vector2(0.9, 0.9),
    roughness: 0.92,
    metalness: 0,
    sheen: 0.25,
    sheenRoughness: 0.7,
    sheenColor: baseColor.clone().lerp(new Color('#ffffff'), 0.35),
    side: DoubleSide,
  });
}

/** 카메라를 따라 도는 조명. 어느 각도로 돌려도 옷의 앞면이 밝게 보인다. */
export function createStudioLights(): Group {
  const lights = new Group();
  const keyLight = new DirectionalLight('#ffffff', 1.55);
  keyLight.position.set(-1.6, 3.2, 3);
  keyLight.target.position.set(0, 0.9, 0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE);
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.012;
  keyLight.shadow.radius = 5;
  const shadowCamera = keyLight.shadow.camera;
  shadowCamera.left = -1.1;
  shadowCamera.right = 1.1;
  shadowCamera.top = 1.4;
  shadowCamera.bottom = -1.4;
  shadowCamera.near = 0.5;
  shadowCamera.far = 8;

  const fillLight = new DirectionalLight('#ffffff', 0.55);
  fillLight.position.set(2.6, 1.6, 2.2);
  const leftRimLight = new DirectionalLight('#ffffff', 1.1);
  leftRimLight.position.set(-2.4, 2.2, -2.4);
  const rightRimLight = new DirectionalLight('#ffffff', 1.1);
  rightRimLight.position.set(2.4, 2.2, -2.4);

  lights.add(
    keyLight,
    keyLight.target,
    fillLight,
    leftRimLight,
    rightRimLight,
    new HemisphereLight('#ffffff', '#a9adb0', 0.55),
  );
  return lights;
}

export function createStudioEnvironment(renderer: WebGLRenderer): Texture {
  const generator = new PMREMGenerator(renderer);
  const environment = generator.fromScene(new RoomEnvironment(), 0.04).texture;
  generator.dispose();
  return environment;
}
