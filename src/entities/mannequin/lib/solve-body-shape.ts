import type {
  BodyModel,
  BodyShape,
  GenderBodyModel,
  GirthName,
  GirthsCm,
  GirthLevels,
  MannequinMeasurements,
  MorphName,
} from '../model/types';
import { applyStandingPose } from './apply-standing-pose';
import { averageJointPosition } from './joints';
import {
  accumulateVertexNormals,
  computeMeshVolume,
  computeVerticalExtent,
  measureGirthAtHeight,
} from './mesh-math';

/** 사람 몸의 평균 밀도. 몸무게를 메시 부피로 바꿀 때 쓴다. */
const BODY_DENSITY_KG_PER_LITER = 1.01;
const LITERS_PER_CUBIC_METER = 1000;
const SOLVER_ITERATIONS = 9;

/** 양수면 larger, 음수면 smaller 쪽 타깃을 쓴다. */
interface ShapeParameters {
  height: number;
  weight: number;
  chest: number;
  waist: number;
  hips: number;
}
type ShapeParameterName = keyof ShapeParameters;

const PARAMETER_LIMITS: Record<ShapeParameterName, [minimum: number, maximum: number]> = {
  height: [-1, 1],
  weight: [-1.5, 3.4],
  chest: [-1.6, 2.4],
  waist: [-1.6, 2.4],
  hips: [-1.6, 2.4],
};

const MORPHS_BY_PARAMETER: Record<
  ShapeParameterName,
  { negative: Array<[MorphName, number]>; positive: Array<[MorphName, number]> }
> = {
  height: { negative: [['shorter', 1]], positive: [['taller', 1]] },
  weight: {
    negative: [['lighter', 1]],
    positive: [
      ['heavier', 0.5],
      ['softer', 0.5],
    ],
  },
  chest: { negative: [['chestSmaller', 1]], positive: [['chestLarger', 1]] },
  waist: { negative: [['waistSmaller', 1]], positive: [['waistLarger', 1]] },
  hips: { negative: [['hipsSmaller', 1]], positive: [['hipsLarger', 1]] },
};

const GIRTH_NAMES: GirthName[] = ['chest', 'waist', 'hips'];

function buildMorphedPositions(
  genderModel: GenderBodyModel,
  parameters: ShapeParameters,
): Float32Array {
  const positions = genderModel.basePositions.slice();
  for (const parameterName of Object.keys(parameters) as ShapeParameterName[]) {
    const amount = parameters[parameterName];
    if (amount === 0) continue;
    const morphs = MORPHS_BY_PARAMETER[parameterName][amount > 0 ? 'positive' : 'negative'];
    for (const [morphName, share] of morphs) {
      const { vertices, deltas } = genderModel.morphTargets[morphName];
      const strength = Math.abs(amount) * share;
      for (let index = 0; index < vertices.length; index++) {
        const start = vertices[index] * 3;
        positions[start] += deltas[index * 3] * strength;
        positions[start + 1] += deltas[index * 3 + 1] * strength;
        positions[start + 2] += deltas[index * 3 + 2] * strength;
      }
    }
  }
  return positions;
}

function locateGirthHeights(
  bodyModel: BodyModel,
  genderModel: GenderBodyModel,
  positions: Float32Array,
): GirthLevels {
  const hipHeight = averageJointPosition(positions, bodyModel.joints.leftHip)[1];
  const neckHeight = averageJointPosition(positions, bodyModel.joints.neckBase)[1];
  const toHeight = (level: number) => hipHeight + (neckHeight - hipHeight) * level;
  return {
    chest: toHeight(genderModel.girthLevels.chest),
    waist: toHeight(genderModel.girthLevels.waist),
    hips: toHeight(genderModel.girthLevels.hips),
  };
}

function measureBody(bodyModel: BodyModel, genderModel: GenderBodyModel, positions: Float32Array) {
  const extent = computeVerticalExtent(positions, bodyModel.triangles);
  const girthHeights = locateGirthHeights(bodyModel, genderModel, positions);
  const measureGirth = (girthName: GirthName) =>
    measureGirthAtHeight(positions, bodyModel.torsoTriangles, girthHeights[girthName]) * 100;
  return {
    girthHeights,
    girthsCm: {
      chest: measureGirth('chest'),
      waist: measureGirth('waist'),
      hips: measureGirth('hips'),
    } satisfies GirthsCm,
    heightCm: (extent.highest - extent.lowest) * 100,
    weightKg:
      computeMeshVolume(positions, bodyModel.triangles) *
      LITERS_PER_CUBIC_METER *
      BODY_DENSITY_KG_PER_LITER,
  };
}

const clampToLimits = (parameterName: ShapeParameterName, value: number) => {
  const [minimum, maximum] = PARAMETER_LIMITS[parameterName];
  return Math.min(maximum, Math.max(minimum, value));
};

/**
 * 키, 몸무게(부피), 둘레(단면)가 입력값과 같아질 때까지 체형 파라미터를 조정한다.
 * 파라미터마다 직전 두 결과의 기울기로 다음 값을 정하는 할선법을 쓴다.
 */
export function solveBodyShape(
  bodyModel: BodyModel,
  measurements: MannequinMeasurements,
): BodyShape {
  const genderModel = bodyModel.genders[measurements.gender];
  const parameters: ShapeParameters = { height: 0, weight: 0, chest: 0, waist: 0, hips: 0 };
  const slopes: ShapeParameters = {
    height: measurements.heightCm > 165 ? 70 : 36,
    weight: 9,
    chest: 8,
    waist: 8,
    hips: 8,
  };
  const targets: Record<ShapeParameterName, number | null> = {
    height: measurements.heightCm,
    weight: measurements.weightKg,
    chest: measurements.chestCm,
    waist: measurements.waistCm,
    hips: measurements.hipsCm,
  };

  let positions = buildMorphedPositions(genderModel, parameters);
  let measured = measureBody(bodyModel, genderModel, positions);
  const readMeasured = (parameterName: ShapeParameterName) => {
    if (parameterName === 'height') return measured.heightCm;
    if (parameterName === 'weight') return measured.weightKg;
    return measured.girthsCm[parameterName];
  };

  const adjustParameter = (parameterName: ShapeParameterName) => {
    const target = targets[parameterName];
    if (target === null) return;
    const before = readMeasured(parameterName);
    const previousValue = parameters[parameterName];
    const nextValue = clampToLimits(
      parameterName,
      previousValue + (target - before) / slopes[parameterName],
    );
    if (Math.abs(nextValue - previousValue) < 1e-4) return;
    parameters[parameterName] = nextValue;
    positions = buildMorphedPositions(genderModel, parameters);
    measured = measureBody(bodyModel, genderModel, positions);
    const slope = (readMeasured(parameterName) - before) / (nextValue - previousValue);
    if (slope > 0.5) slopes[parameterName] = slope;
  };

  for (let iteration = 0; iteration < SOLVER_ITERATIONS; iteration++) {
    adjustParameter('height');
    adjustParameter('weight');
    GIRTH_NAMES.forEach(adjustParameter);
  }

  return {
    gender: measurements.gender,
    bindPositions: positions,
    ...createPosedSurface(bodyModel, positions),
    girthsCm: measured.girthsCm,
    girthHeights: measured.girthHeights,
  };
}

function createPosedSurface(bodyModel: BodyModel, bindPositions: Float32Array) {
  const triangleLists = [bodyModel.triangles, bodyModel.helperTriangles];
  const posedPositions = applyStandingPose(
    bodyModel,
    bindPositions,
    bindPositions,
    bodyModel.poseWeights,
  );
  return {
    bindNormals: accumulateVertexNormals(bindPositions, triangleLists),
    posedPositions,
    floorHeight: computeVerticalExtent(posedPositions, bodyModel.triangles).lowest,
    posedNormals: accumulateVertexNormals(posedPositions, triangleLists),
  };
}
