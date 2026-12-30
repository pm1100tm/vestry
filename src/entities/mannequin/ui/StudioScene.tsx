import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { CanvasTexture, type Group } from 'three';
import {
  createStudioEnvironment,
  createStudioLights,
  STUDIO_ENVIRONMENT_INTENSITY,
} from '../lib/studio-look';

function createFloorShadowTexture(): CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d')!;
  const gradient = context.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  gradient.addColorStop(0, 'rgba(22, 30, 48, 0.5)');
  gradient.addColorStop(0.45, 'rgba(22, 30, 48, 0.2)');
  gradient.addColorStop(1, 'rgba(22, 30, 48, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

/** 스튜디오 조명, 반사 환경, 바닥 그림자 */
export function StudioScene() {
  const getStageState = useThree((state) => state.get);
  const lightsRef = useRef<Group>(null);
  const lights = useMemo(() => createStudioLights(), []);
  const floorShadowTexture = useMemo(() => createFloorShadowTexture(), []);

  useEffect(() => {
    const { gl: renderer, scene } = getStageState();
    const environment = createStudioEnvironment(renderer);
    scene.environment = environment;
    scene.environmentIntensity = STUDIO_ENVIRONMENT_INTENSITY;
    return () => {
      scene.environment = null;
      environment.dispose();
    };
  }, [getStageState]);

  useEffect(() => () => floorShadowTexture.dispose(), [floorShadowTexture]);

  useFrame(({ camera }) => {
    if (!lightsRef.current) return;
    lightsRef.current.rotation.y = Math.atan2(camera.position.x, camera.position.z);
  });

  return (
    <>
      <primitive ref={lightsRef} object={lights} />
      <mesh rotation-x={-Math.PI / 2} position-y={0.001}>
        <planeGeometry args={[1.1, 0.8]} />
        <meshBasicMaterial map={floorShadowTexture} transparent depthWrite={false} />
      </mesh>
    </>
  );
}
