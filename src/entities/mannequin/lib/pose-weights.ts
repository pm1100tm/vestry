import { POSE_BONES } from '../model/constants';
import type { PoseBone } from '../model/types';

const ARM_BONES: PoseBone[] = ['leftUpperArm', 'rightUpperArm', 'leftForearm', 'rightForearm'];
const ARM_BONE_INDICES = ARM_BONES.map((bone) => POSE_BONES.indexOf(bone));

/** 정점이 팔(소매)에 속하는 정도. 0 이면 몸통, 1 이면 팔 */
export function sumArmWeight(poseWeights: ArrayLike<number>, vertex: number): number {
  let armWeight = 0;
  for (const boneIndex of ARM_BONE_INDICES) {
    armWeight += poseWeights[vertex * POSE_BONES.length + boneIndex];
  }
  return armWeight;
}
