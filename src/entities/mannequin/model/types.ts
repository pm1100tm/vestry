export type MannequinGender = 'female' | 'male';

/** 직접 입력하지 않은 둘레는 null 이며, 키와 몸무게로 만든 체형의 값을 그대로 쓴다. */
export interface MannequinMeasurements {
  gender: MannequinGender;
  heightCm: number;
  weightKg: number;
  chestCm: number | null;
  waistCm: number | null;
  hipsCm: number | null;
}

export type GirthName = 'chest' | 'waist' | 'hips';
export type GirthsCm = Record<GirthName, number>;

/** 옷의 완성 치수. 없는 항목은 원본 실루엣을 유지한다. */
export interface GarmentSizeSpec {
  chestCm?: number;
  waistCm?: number;
  hipsCm?: number;
}

export type PoseBone =
  | 'body'
  | 'leftShoulder'
  | 'rightShoulder'
  | 'leftUpperArm'
  | 'rightUpperArm'
  | 'leftForearm'
  | 'rightForearm'
  | 'leftLeg'
  | 'rightLeg';

export type JointName =
  | 'leftShoulder'
  | 'rightShoulder'
  | 'leftElbow'
  | 'rightElbow'
  | 'leftWrist'
  | 'rightWrist'
  | 'leftHip'
  | 'rightHip'
  | 'leftKnee'
  | 'neckBase';

export interface MorphTarget {
  vertices: Uint16Array;
  /** 미터 단위 이동량 */
  deltas: Float32Array;
}

export type MorphName =
  | 'shorter'
  | 'taller'
  | 'lighter'
  | 'heavier'
  | 'softer'
  | 'chestSmaller'
  | 'chestLarger'
  | 'waistSmaller'
  | 'waistLarger'
  | 'hipsSmaller'
  | 'hipsLarger';

export type GirthLevels = Record<GirthName, number>;

export interface GenderBodyModel {
  basePositions: Float32Array;
  morphTargets: Record<MorphName, MorphTarget>;
  /** 고관절(0) ~ 목 시작점(1) 사이에서 각 둘레를 재는 높이 비율 */
  girthLevels: GirthLevels;
}

export interface BodyModel {
  vertexCount: number;
  triangles: Uint16Array;
  /** 화면에는 보이지 않지만 옷이 기준으로 삼는 보조 면 */
  helperTriangles: Uint16Array;
  /** 팔을 제외한 면. 둘레를 잴 때 쓴다. */
  torsoTriangles: Uint16Array;
  /** 정점마다 POSE_BONES 순서로 0~1 가중치 */
  poseWeights: Float32Array;
  joints: Record<JointName, number[]>;
  genders: Record<MannequinGender, GenderBodyModel>;
}

/** 입력 치수를 풀어낸 몸. 옷은 팔을 벌린 bindPositions 기준으로 맞춘 뒤 자세를 적용한다. */
export interface BodyShape {
  gender: MannequinGender;
  bindPositions: Float32Array;
  bindNormals: Float32Array;
  posedPositions: Float32Array;
  posedNormals: Float32Array;
  /** 발바닥 높이(m). 바닥에 세울 때 쓴다. */
  floorHeight: number;
  girthsCm: GirthsCm;
  girthHeights: GirthLevels;
}

export interface GarmentModel {
  garmentId: string;
  clothVertexCount: number;
  isTintable: boolean;
  colorTextureUrl: string | null;
  normalTextureUrl: string | null;
  axisScales: Array<{ firstVertex: number; secondVertex: number; referenceDistance: number }>;
  anchorVertices: Uint16Array;
  anchorWeights: Float32Array;
  offsets: Float32Array;
  clothTriangles: Uint32Array;
  renderVertexToCloth: Uint32Array;
  uvs: Float32Array;
  renderTriangles: Uint32Array;
  coveredBodyVertices: Uint16Array;
}

export interface FittedGarment {
  garment: GarmentModel;
  /** 렌더링용 정점 순서로 펼친 결과 */
  renderPositions: Float32Array;
  renderNormals: Float32Array;
  /** 실제로 그릴 면. 겉옷에 가려진 면은 빠진다. */
  renderTriangles: Uint32Array;
  sleeveWeights: Float32Array;
}
