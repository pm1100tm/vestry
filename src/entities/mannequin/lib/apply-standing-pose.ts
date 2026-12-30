import { POSE_BONES } from '../model/constants';
import type { BodyModel, PoseBone } from '../model/types';
import { averageJointPosition, type Vector3Tuple } from './joints';

interface JointRotation {
  /** 정면에서 봤을 때 몸 안쪽으로 모으는 각도(라디안) */
  inward: number;
  /** 옆에서 봤을 때 뒤로 보내는 각도(라디안) */
  backward: number;
}

/** 원본은 팔다리를 벌린 자세라서, 매장 마네킹처럼 자연스럽게 선 자세로 바꾼다. */
const STANDING_POSE = {
  shoulder: { inward: 0.1, backward: 0 },
  upperArm: { inward: 0.44, backward: 0.02 },
  forearm: { inward: 0.02, backward: 0.42 },
  leg: { inward: 0.085, backward: 0 },
} satisfies Record<string, JointRotation>;

type RigidTransform = (x: number, y: number, z: number, output: Vector3Tuple) => void;

const composeRotationAroundPivot = (
  parentTransform: RigidTransform,
  pivot: Vector3Tuple,
  rotation: JointRotation,
  sideDirection: number,
): RigidTransform => {
  const inwardCosine = Math.cos(rotation.inward * sideDirection);
  const inwardSine = Math.sin(rotation.inward * sideDirection);
  const backwardCosine = Math.cos(rotation.backward);
  const backwardSine = Math.sin(rotation.backward);
  return (x, y, z, output) => {
    const offsetX = x - pivot[0];
    const offsetY = y - pivot[1];
    const offsetZ = z - pivot[2];
    const pitchedY = offsetY * backwardCosine - offsetZ * backwardSine;
    const pitchedZ = offsetY * backwardSine + offsetZ * backwardCosine;
    parentTransform(
      pivot[0] + offsetX * inwardCosine - pitchedY * inwardSine,
      pivot[1] + offsetX * inwardSine + pitchedY * inwardCosine,
      pivot[2] + pitchedZ,
      output,
    );
  };
};

const keepInPlace: RigidTransform = (x, y, z, output) => {
  output[0] = x;
  output[1] = y;
  output[2] = z;
};

function createBoneTransforms(
  bodyModel: BodyModel,
  bodyBindPositions: ArrayLike<number>,
): Record<PoseBone, RigidTransform> {
  const createLimbs = (side: 'left' | 'right') => {
    const sideDirection = side === 'left' ? -1 : 1;
    const locateJoint = (joint: 'Shoulder' | 'Elbow' | 'Hip') =>
      averageJointPosition(bodyBindPositions, bodyModel.joints[`${side}${joint}`]);
    const shoulderPivot = locateJoint('Shoulder');
    const collarPivot: Vector3Tuple = [shoulderPivot[0] * 0.25, shoulderPivot[1], shoulderPivot[2]];
    const rotate = (parent: RigidTransform, pivot: Vector3Tuple, rotation: JointRotation) =>
      composeRotationAroundPivot(parent, pivot, rotation, sideDirection);
    const shoulder = rotate(keepInPlace, collarPivot, STANDING_POSE.shoulder);
    const upperArm = rotate(shoulder, shoulderPivot, STANDING_POSE.upperArm);
    const forearm = rotate(upperArm, locateJoint('Elbow'), STANDING_POSE.forearm);
    const leg = rotate(keepInPlace, locateJoint('Hip'), STANDING_POSE.leg);
    return { shoulder, upperArm, forearm, leg };
  };
  const left = createLimbs('left');
  const right = createLimbs('right');
  return {
    body: keepInPlace,
    leftShoulder: left.shoulder,
    rightShoulder: right.shoulder,
    leftUpperArm: left.upperArm,
    rightUpperArm: right.upperArm,
    leftForearm: left.forearm,
    rightForearm: right.forearm,
    leftLeg: left.leg,
    rightLeg: right.leg,
  };
}

/** 뼈 가중치에 따라 팔을 내린 자세로 정점을 옮긴다. 몸과 옷에 같은 변환을 쓴다. */
export function applyStandingPose(
  bodyModel: BodyModel,
  bodyBindPositions: ArrayLike<number>,
  targetPositions: ArrayLike<number>,
  targetPoseWeights: ArrayLike<number>,
): Float32Array {
  const transforms = createBoneTransforms(bodyModel, bodyBindPositions);
  const orderedTransforms = POSE_BONES.map((bone) => transforms[bone]);
  const posedPositions = new Float32Array(targetPositions.length);
  const moved: Vector3Tuple = [0, 0, 0];

  for (let vertex = 0; vertex < targetPositions.length / 3; vertex++) {
    const start = vertex * 3;
    const x = targetPositions[start];
    const y = targetPositions[start + 1];
    const z = targetPositions[start + 2];
    let totalWeight = 0;
    for (let bone = 0; bone < orderedTransforms.length; bone++) {
      const weight = targetPoseWeights[vertex * POSE_BONES.length + bone];
      if (weight === 0) continue;
      orderedTransforms[bone](x, y, z, moved);
      posedPositions[start] += moved[0] * weight;
      posedPositions[start + 1] += moved[1] * weight;
      posedPositions[start + 2] += moved[2] * weight;
      totalWeight += weight;
    }
    posedPositions[start] /= totalWeight || 1;
    posedPositions[start + 1] /= totalWeight || 1;
    posedPositions[start + 2] /= totalWeight || 1;
  }
  return posedPositions;
}
