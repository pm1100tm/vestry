import { decodeBinaryContainer } from '@/shared/lib/binary-container';
import { MORPH_NAMES } from '../model/constants';
import type {
  BodyModel,
  GenderBodyModel,
  GirthLevels,
  JointName,
  MannequinGender,
  MorphName,
  MorphTarget,
  PoseBone,
} from '../model/types';
import { averageJointPosition } from './joints';
import { measureGirthAtHeight } from './mesh-math';
import { sumArmWeight } from './pose-weights';

interface BodyFileMetadata {
  vertexCount: number;
  positionUnitsPerMeter: number;
  poseBones: PoseBone[];
  joints: Record<JointName, number[]>;
}

const ARM_WEIGHT_LIMIT = 0.5;

/** 둘레를 재는 높이를 찾는 범위(고관절 0 ~ 목 시작점 1)와, 가장 굵은/가는 곳 중 무엇을 찾는지 */
const GIRTH_SEARCH = {
  chest: { from: 0.62, to: 0.74, pick: 'largest' },
  waist: { from: 0.28, to: 0.5, pick: 'smallest' },
  hips: { from: -0.12, to: 0.12, pick: 'largest' },
} as const;
const GIRTH_SEARCH_STEPS = 16;

export function createBodyModel(buffer: ArrayBuffer): BodyModel {
  const { metadata, getArray } = decodeBinaryContainer<BodyFileMetadata>(buffer);
  const toMeters = (quantized: Int16Array) =>
    Float32Array.from(quantized, (value) => value / metadata.positionUnitsPerMeter);

  const triangles = getArray<Uint16Array>('triangles');
  const poseWeights = Float32Array.from(
    getArray<Uint8Array>('poseWeights'),
    (value) => value / 255,
  );
  const torsoTriangles = selectTorsoTriangles(triangles, poseWeights);

  const createGenderModel = (gender: MannequinGender): GenderBodyModel => {
    const basePositions = toMeters(getArray<Int16Array>(`${gender}.positions`));
    const morphTargets = Object.fromEntries(
      MORPH_NAMES.map((morphName): [MorphName, MorphTarget] => [
        morphName,
        {
          vertices: getArray<Uint16Array>(`${gender}.${morphName}.vertices`),
          deltas: toMeters(getArray<Int16Array>(`${gender}.${morphName}.deltas`)),
        },
      ]),
    ) as Record<MorphName, MorphTarget>;
    return {
      basePositions,
      morphTargets,
      girthLevels: findGirthLevels(basePositions, torsoTriangles, metadata.joints),
    };
  };

  return {
    vertexCount: metadata.vertexCount,
    triangles,
    helperTriangles: getArray<Uint16Array>('helperTriangles'),
    torsoTriangles,
    poseWeights,
    joints: metadata.joints,
    genders: { female: createGenderModel('female'), male: createGenderModel('male') },
  };
}

function selectTorsoTriangles(triangles: Uint16Array, poseWeights: Float32Array): Uint16Array {
  const isTorsoVertex = (vertex: number) => sumArmWeight(poseWeights, vertex) <= ARM_WEIGHT_LIMIT;
  const torsoTriangles: number[] = [];
  for (let corner = 0; corner < triangles.length; corner += 3) {
    const corners = [triangles[corner], triangles[corner + 1], triangles[corner + 2]];
    if (corners.every(isTorsoVertex)) torsoTriangles.push(...corners);
  }
  return Uint16Array.from(torsoTriangles);
}

function findGirthLevels(
  positions: Float32Array,
  torsoTriangles: Uint16Array,
  joints: Record<JointName, number[]>,
): GirthLevels {
  const hipHeight = averageJointPosition(positions, joints.leftHip)[1];
  const neckHeight = averageJointPosition(positions, joints.neckBase)[1];
  const findLevel = ({ from, to, pick }: (typeof GIRTH_SEARCH)[keyof typeof GIRTH_SEARCH]) => {
    let bestLevel: number = from;
    let bestGirth = pick === 'largest' ? -Infinity : Infinity;
    for (let step = 0; step <= GIRTH_SEARCH_STEPS; step++) {
      const level = from + ((to - from) * step) / GIRTH_SEARCH_STEPS;
      const height = hipHeight + (neckHeight - hipHeight) * level;
      const girth = measureGirthAtHeight(positions, torsoTriangles, height);
      if (pick === 'largest' ? girth > bestGirth : girth < bestGirth) {
        bestGirth = girth;
        bestLevel = level;
      }
    }
    return bestLevel;
  };
  return {
    chest: findLevel(GIRTH_SEARCH.chest),
    waist: findLevel(GIRTH_SEARCH.waist),
    hips: findLevel(GIRTH_SEARCH.hips),
  };
}
