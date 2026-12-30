import { Canvas } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import { NeutralToneMapping } from 'three';
import {
  STAGE_CAMERA_DISTANCE,
  STAGE_CAMERA_HEIGHT,
  STAGE_FIELD_OF_VIEW_DEGREES,
} from '../lib/stage-framing';
import type { DressedMannequin } from '../model/use-dressed-mannequin';
import { DressedMannequinModel } from './DressedMannequinModel';
import { StudioScene } from './StudioScene';
import { TurntableControls, type ViewAngleRequest } from './TurntableControls';

interface MannequinStageProps {
  mannequin: DressedMannequin | null;
  isAutoRotating: boolean;
  /** 스크린리더에 읽어 줄 현재 장면 설명 */
  label: string;
  zoom?: number;
  canTilt?: boolean;
  viewAngleRequest?: ViewAngleRequest | null;
  onDragStart?: () => void;
}

/** 화면 밖에 있을 때는 그리지 않아 배터리와 GPU 를 아낀다. */
function useIsOnScreen() {
  const elementRef = useRef<HTMLDivElement>(null);
  const [isOnScreen, setIsOnScreen] = useState(true);
  useEffect(() => {
    if (!elementRef.current) return;
    const observer = new IntersectionObserver(([entry]) => setIsOnScreen(entry.isIntersecting));
    observer.observe(elementRef.current);
    return () => observer.disconnect();
  }, []);
  return { elementRef, isOnScreen };
}

export function MannequinStage({
  mannequin,
  isAutoRotating,
  label,
  zoom = 1,
  canTilt = false,
  viewAngleRequest = null,
  onDragStart,
}: MannequinStageProps) {
  const { elementRef, isOnScreen } = useIsOnScreen();
  const frameloop = !isOnScreen ? 'never' : isAutoRotating ? 'always' : 'demand';

  return (
    <div
      ref={elementRef}
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
      role="img"
      aria-label={label}
    >
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        frameloop={frameloop}
        gl={{ alpha: true, antialias: true, toneMapping: NeutralToneMapping }}
        camera={{
          fov: STAGE_FIELD_OF_VIEW_DEGREES,
          near: 0.1,
          far: 30,
          position: [0, STAGE_CAMERA_HEIGHT, STAGE_CAMERA_DISTANCE],
        }}
      >
        <StudioScene />
        <TurntableControls
          isAutoRotating={isAutoRotating}
          zoom={zoom}
          canTilt={canTilt}
          viewAngleRequest={viewAngleRequest}
          onDragStart={onDragStart}
        />
        {mannequin && <DressedMannequinModel mannequin={mannequin} />}
      </Canvas>
    </div>
  );
}
