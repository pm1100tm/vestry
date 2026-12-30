import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useEffectEvent, useMemo } from 'react';
import type { PerspectiveCamera } from 'three';
import { MannequinTurntable, type ViewAngle } from '../lib/mannequin-turntable';

/** 같은 각도를 다시 눌러도 움직이도록 요청마다 번호를 붙인다. */
export interface ViewAngleRequest {
  angle: ViewAngle;
  requestId: number;
}

interface TurntableControlsProps {
  isAutoRotating: boolean;
  zoom: number;
  /** 위아래로도 기울여 볼 수 있게 할지 */
  canTilt: boolean;
  viewAngleRequest: ViewAngleRequest | null;
  onDragStart?: () => void;
}

export function TurntableControls({
  isAutoRotating,
  zoom,
  canTilt,
  viewAngleRequest,
  onDragStart,
}: TurntableControlsProps) {
  const camera = useThree((state) => state.camera);
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const turntable = useMemo(() => new MannequinTurntable(camera as PerspectiveCamera), [camera]);
  const notifyDragStart = useEffectEvent(() => onDragStart?.());

  useEffect(
    () =>
      turntable.connect(
        canvas,
        () => invalidate(),
        () => notifyDragStart(),
      ),
    [canvas, invalidate, turntable],
  );

  useEffect(() => {
    turntable.allowTilt(canTilt);
    turntable.setAutoRotation(isAutoRotating);
    turntable.setZoom(zoom);
    invalidate();
  }, [canTilt, invalidate, isAutoRotating, turntable, zoom]);

  useEffect(() => {
    if (!viewAngleRequest) return;
    turntable.turnTo(viewAngleRequest.angle);
    invalidate();
  }, [invalidate, turntable, viewAngleRequest]);

  useFrame((_, elapsedSeconds) => {
    if (turntable.advance(elapsedSeconds)) invalidate();
  });

  return null;
}
