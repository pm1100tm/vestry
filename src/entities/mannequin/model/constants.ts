import type { MorphName, PoseBone } from './types';

/** 바디 파일의 가중치 저장 순서와 같아야 한다. */
export const POSE_BONES: readonly PoseBone[] = [
  'body',
  'leftShoulder',
  'rightShoulder',
  'leftUpperArm',
  'rightUpperArm',
  'leftForearm',
  'rightForearm',
  'leftLeg',
  'rightLeg',
];

export const MORPH_NAMES: readonly MorphName[] = [
  'shorter',
  'taller',
  'lighter',
  'heavier',
  'softer',
  'chestSmaller',
  'chestLarger',
  'waistSmaller',
  'waistLarger',
  'hipsSmaller',
  'hipsLarger',
];
