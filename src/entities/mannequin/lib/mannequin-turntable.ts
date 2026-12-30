import { MathUtils, Vector3, type PerspectiveCamera } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { STAGE_CAMERA_DISTANCE, STAGE_CAMERA_HEIGHT } from './stage-framing';

export type ViewAngle = 'front' | 'side' | 'back';

const AZIMUTH_BY_VIEW_ANGLE: Record<ViewAngle, number> = {
  front: 0,
  side: Math.PI / 2,
  back: Math.PI,
};
const LEVEL_POLAR_ANGLE = Math.PI / 2;
const MAX_TILT_UP_RADIANS = 0.42;
const MAX_TILT_DOWN_RADIANS = 0.04;
const VIEW_TRANSITION_SPEED = 5;
/** 멈춰 있다가 다시 그리는 첫 프레임이 건너뛰지 않게 한다. */
const MAX_FRAME_SECONDS = 1 / 20;
const ANGLE_TOLERANCE = 0.003;
const DISTANCE_TOLERANCE = 0.002;

/** 마네킹을 회전판에 올린 것처럼 카메라를 좌우로 돌린다. */
export class MannequinTurntable {
  private readonly camera: PerspectiveCamera;
  private readonly orbitControls: OrbitControls;
  private readonly cameraOffset = new Vector3();
  private targetAzimuth: number | null = null;
  private targetDistance = STAGE_CAMERA_DISTANCE;

  constructor(camera: PerspectiveCamera) {
    this.camera = camera;
    this.orbitControls = new OrbitControls(camera);
    this.orbitControls.enablePan = false;
    this.orbitControls.enableZoom = false;
    this.orbitControls.enableDamping = true;
    this.orbitControls.dampingFactor = 0.08;
    this.orbitControls.rotateSpeed = 0.9;
    this.orbitControls.autoRotateSpeed = 2.4;
    this.orbitControls.target.set(0, STAGE_CAMERA_HEIGHT, 0);
    this.allowTilt(false);
  }

  /** 캔버스의 마우스와 터치를 받기 시작하고, 연결을 끊는 함수를 돌려준다. */
  connect(canvas: HTMLElement, onMove: () => void, onDragStart: () => void): () => void {
    const handleDragStart = () => {
      this.targetAzimuth = null;
      onDragStart();
    };
    this.orbitControls.connect(canvas);
    // 세로로 쓸면 페이지가 스크롤되고, 가로로 쓸면 마네킹이 돈다.
    canvas.style.touchAction = 'pan-y';
    this.orbitControls.addEventListener('change', onMove);
    this.orbitControls.addEventListener('start', handleDragStart);
    return () => {
      this.orbitControls.removeEventListener('change', onMove);
      this.orbitControls.removeEventListener('start', handleDragStart);
      this.orbitControls.dispose();
    };
  }

  allowTilt(isAllowed: boolean): void {
    this.orbitControls.minPolarAngle = LEVEL_POLAR_ANGLE - (isAllowed ? MAX_TILT_UP_RADIANS : 0);
    this.orbitControls.maxPolarAngle = LEVEL_POLAR_ANGLE + (isAllowed ? MAX_TILT_DOWN_RADIANS : 0);
  }

  setAutoRotation(isAutoRotating: boolean): void {
    this.orbitControls.autoRotate = isAutoRotating;
  }

  setZoom(zoom: number): void {
    this.targetDistance = STAGE_CAMERA_DISTANCE / zoom;
  }

  turnTo(angle: ViewAngle): void {
    this.targetAzimuth = AZIMUTH_BY_VIEW_ANGLE[angle];
  }

  /** 한 프레임만큼 움직인다. 목표까지 더 가야 하면 true 를 돌려준다. */
  advance(elapsedSeconds: number): boolean {
    const deltaSeconds = Math.min(elapsedSeconds, MAX_FRAME_SECONDS);
    const easing = 1 - Math.exp(-VIEW_TRANSITION_SPEED * deltaSeconds);
    this.cameraOffset.copy(this.camera.position).sub(this.orbitControls.target);
    const isZooming = this.advanceZoom(easing);
    const isTurning = this.advanceTurn(easing);
    if (isZooming || isTurning) {
      this.camera.position.copy(this.orbitControls.target).add(this.cameraOffset);
    }
    this.orbitControls.update(deltaSeconds);
    return isZooming || isTurning;
  }

  private advanceZoom(easing: number): boolean {
    const currentDistance = this.cameraOffset.length();
    if (Math.abs(this.targetDistance - currentDistance) < DISTANCE_TOLERANCE) return false;
    this.cameraOffset.setLength(MathUtils.lerp(currentDistance, this.targetDistance, easing));
    return true;
  }

  private advanceTurn(easing: number): boolean {
    if (this.targetAzimuth === null) return false;
    const currentAzimuth = Math.atan2(this.cameraOffset.x, this.cameraOffset.z);
    const remainingAngle =
      MathUtils.euclideanModulo(this.targetAzimuth - currentAzimuth + Math.PI, Math.PI * 2) -
      Math.PI;
    if (Math.abs(remainingAngle) < ANGLE_TOLERANCE) this.targetAzimuth = null;
    this.cameraOffset.applyAxisAngle(this.camera.up, remainingAngle * easing);
    return true;
  }
}
