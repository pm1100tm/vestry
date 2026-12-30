import { POSE_BONES } from '../model/constants';
import type {
  BodyModel,
  BodyShape,
  FittedGarment,
  GarmentModel,
  GarmentSizeSpec,
  GirthName,
  MannequinGender,
} from '../model/types';
import { applyStandingPose } from './apply-standing-pose';
import { accumulateVertexNormals, measureGirthAtHeight } from './mesh-math';
import { sumArmWeight } from './pose-weights';
import { SurfaceIndex } from './surface-index';

/** 옷감 두께만큼 몸에서 띄우는 거리(m) */
const SKIN_CLEARANCE = 0.004;
/** 겹쳐 입은 옷 사이의 거리(m) */
const LAYER_CLEARANCE = 0.009;
/** 안쪽 옷 때문에 겉옷이 부풀 수 있는 한도. 넘는 만큼은 안쪽 옷이 눌린다. */
const MAX_LAYER_PUSH = 0.014;
/** 겉옷이 안쪽 옷을 누르는 범위 */
const TUCK_SEARCH_RADIUS = 0.08;
const TUCK_SIDEWAYS_LIMIT = 0.025;
const TUCK_DEPTH = 0.004;
/** 크게 눌러 이웃과 고르게 나눈 뒤, 남은 부분을 한 번 더 좁게 누른다. */
const TUCK_SMOOTHING_PASSES = [10, 2];
/** 아무리 큰 사이즈여도 표면에서 이 이상 띄우지 않는다(m). */
const MAX_LOOSENESS = 0.045;
/** 작은 사이즈는 몸에 붙는 데까지만 줄인다(m). */
const MAX_TIGHTENING = 0.012;
/** 소매는 몸판이 커진 만큼 다 커지지 않는다. */
const SLEEVE_LOOSENESS_RATIO = 0.45;

/** 천이 오목한 곳을 건너뛰어 걸쳐지도록 다듬는 횟수 */
const DRAPE_ITERATIONS = 28;
const COVERAGE_DIRECTIONS = 36;
const COVERAGE_CELL_HEIGHT = 0.03;
const COVERAGE_SAMPLES = 3;
/** 앞이 열린 겉옷의 틈으로 비스듬히 들여다보이는 범위(칸 수) */
const OPENING_MARGIN_CELLS = 4;
/** 팔에 묶인 정점이 이 비율보다 적으면 소매 없는 옷으로 본다. */
const SLEEVELESS_RATIO = 0.04;
const DIRECTION_SMOOTHING_ITERATIONS = 10;
const PUSH_SMOOTHING_ITERATIONS = 8;
/** 옷에 덮인 피부를 안쪽으로 눌러 두는 깊이(m) */
const COVERED_SKIN_DEPTH = 0.016;
/** 이동량을 고르게 나눈 뒤에도 표면 안쪽으로 이보다 깊이 들어간 정점은 다시 밀어낸다(m). */
const SKIN_PENETRATION_TOLERANCE = 0.002;
/** 천의 법선과 바깥 방향이 이보다 어긋나면 접힌 것으로 본다(코사인). */
const FOLD_COSINE = 0.35;
const UNFOLD_ITERATIONS = 40;

const GIRTH_NAMES: GirthName[] = ['hips', 'waist', 'chest'];

/** 몸 위에 옷 정점을 올린다. (정점 3개의 가중 평균 + 체형 비율만큼 늘린 오프셋) */
function bindClothToBody(garment: GarmentModel, bodyPositions: Float32Array): Float32Array {
  const axisRatios = garment.axisScales.map(
    ({ firstVertex, secondVertex, referenceDistance }, axis) =>
      Math.abs(bodyPositions[firstVertex * 3 + axis] - bodyPositions[secondVertex * 3 + axis]) /
      referenceDistance,
  );
  const clothPositions = new Float32Array(garment.clothVertexCount * 3);
  for (let vertex = 0; vertex < garment.clothVertexCount; vertex++) {
    for (let axis = 0; axis < 3; axis++) {
      let coordinate = garment.offsets[vertex * 3 + axis] * (axisRatios[axis] ?? 1);
      for (let anchor = 0; anchor < 3; anchor++) {
        coordinate +=
          bodyPositions[garment.anchorVertices[vertex * 3 + anchor] * 3 + axis] *
          garment.anchorWeights[vertex * 3 + anchor];
      }
      clothPositions[vertex * 3 + axis] = coordinate;
    }
  }
  return clothPositions;
}

/** 몸 정점의 값을 옷 정점으로 옮긴다. */
function transferFromBody(
  garment: GarmentModel,
  bodyValues: Float32Array,
  valuesPerVertex: number,
): Float32Array {
  const transferred = new Float32Array(garment.clothVertexCount * valuesPerVertex);
  for (let vertex = 0; vertex < garment.clothVertexCount; vertex++) {
    for (let anchor = 0; anchor < 3; anchor++) {
      const anchorStart = garment.anchorVertices[vertex * 3 + anchor] * valuesPerVertex;
      const anchorWeight = Math.max(0, garment.anchorWeights[vertex * 3 + anchor]);
      for (let component = 0; component < valuesPerVertex; component++) {
        transferred[vertex * valuesPerVertex + component] +=
          bodyValues[anchorStart + component] * anchorWeight;
      }
    }
  }
  return transferred;
}

/**
 * 치마처럼 소매가 없는 옷인데 원본에서 가까운 손에 묶인 정점이 있으면,
 * 팔을 내릴 때 밑단이 딸려 가므로 팔 가중치를 몸으로 돌린다.
 */
function releaseStrayArmWeights(garment: GarmentModel, poseWeights: Float32Array): Float32Array {
  let sleeveVertexCount = 0;
  for (let vertex = 0; vertex < garment.clothVertexCount; vertex++) {
    if (sumArmWeight(poseWeights, vertex) > 0.5) sleeveVertexCount += 1;
  }
  if (sleeveVertexCount > garment.clothVertexCount * SLEEVELESS_RATIO) return poseWeights;
  const bodyBoneIndex = POSE_BONES.indexOf('body');
  for (let vertex = 0; vertex < garment.clothVertexCount; vertex++) {
    const armWeight = sumArmWeight(poseWeights, vertex);
    if (armWeight < 0.5) continue;
    const start = vertex * POSE_BONES.length;
    poseWeights.fill(0, start, start + POSE_BONES.length);
    poseWeights[start + bodyBoneIndex] = 1;
  }
  return poseWeights;
}

function selectBodicePanels(garment: GarmentModel, poseWeights: Float32Array): Uint32Array {
  const isBodiceVertex = (vertex: number) => sumArmWeight(poseWeights, vertex) <= 0.5;
  const triangles: number[] = [];
  for (let corner = 0; corner < garment.clothTriangles.length; corner += 3) {
    const corners = garment.clothTriangles.subarray(corner, corner + 3);
    if (corners.every(isBodiceVertex)) triangles.push(...corners);
  }
  return Uint32Array.from(triangles);
}

/** 사이즈표의 완성 둘레가 되려면 각 높이에서 옷을 얼마나 키워야 하는지 구한다. */
function resolveLoosenessByHeight(
  clothPositions: Float32Array,
  bodicePanels: Uint32Array,
  bodyShape: BodyShape,
  sizeSpec: GarmentSizeSpec,
): Array<{ height: number; looseness: number }> {
  const targets = { chest: sizeSpec.chestCm, waist: sizeSpec.waistCm, hips: sizeSpec.hipsCm };
  return GIRTH_NAMES.flatMap((girthName) => {
    const targetCm = targets[girthName];
    if (targetCm === undefined) return [];
    const height = bodyShape.girthHeights[girthName];
    const currentGirth = measureGirthAtHeight(clothPositions, bodicePanels, height);
    if (currentGirth === 0) return [];
    const radiusGrowth = (targetCm / 100 - currentGirth) / (2 * Math.PI);
    return [
      { height, looseness: Math.min(MAX_LOOSENESS, Math.max(-MAX_TIGHTENING, radiusGrowth)) },
    ];
  });
}

function interpolateLooseness(
  controlPoints: Array<{ height: number; looseness: number }>,
  height: number,
): number {
  if (controlPoints.length === 0) return 0;
  if (height <= controlPoints[0].height) return controlPoints[0].looseness;
  for (let index = 1; index < controlPoints.length; index++) {
    const lower = controlPoints[index - 1];
    const upper = controlPoints[index];
    if (height > upper.height) continue;
    const ratio = (height - lower.height) / (upper.height - lower.height);
    const eased = ratio * ratio * (3 - 2 * ratio);
    return lower.looseness + (upper.looseness - lower.looseness) * eased;
  }
  return controlPoints[controlPoints.length - 1].looseness;
}

/** 목둘레와 어깨선은 사이즈가 커져도 뜨지 않게 서서히 0으로 줄인다. */
function computeShoulderFade(height: number, chestHeight: number, neckHeight: number): number {
  const fadeStart = chestHeight + (neckHeight - chestHeight) * 0.35;
  const ratio = (height - fadeStart) / (neckHeight - fadeStart);
  return 1 - Math.min(1, Math.max(0, ratio)) * 0.9;
}

function applySizeSpec(
  clothPositions: Float32Array,
  outwardDirections: Float32Array,
  clothPoseWeights: Float32Array,
  controlPoints: Array<{ height: number; looseness: number }>,
  chestHeight: number,
  neckHeight: number,
): void {
  if (controlPoints.length === 0) return;
  for (let vertex = 0; vertex < clothPositions.length / 3; vertex++) {
    const start = vertex * 3;
    const sleeveWeight = sumArmWeight(clothPoseWeights, vertex);
    const height = clothPositions[start + 1];
    const bodiceLooseness =
      interpolateLooseness(controlPoints, height) *
      computeShoulderFade(height, chestHeight, neckHeight);
    const sleeveLooseness =
      controlPoints[controlPoints.length - 1].looseness * SLEEVE_LOOSENESS_RATIO;
    const looseness = bodiceLooseness * (1 - sleeveWeight) + sleeveLooseness * sleeveWeight;
    for (let axis = 0; axis < 3; axis++) {
      clothPositions[start + axis] += outwardDirections[start + axis] * looseness;
    }
  }
}

const clothNeighborsCache = new WeakMap<GarmentModel, number[][]>();

function getClothNeighbors(garment: GarmentModel): number[][] {
  const cached = clothNeighborsCache.get(garment);
  if (cached) return cached;
  const neighborSets = Array.from({ length: garment.clothVertexCount }, () => new Set<number>());
  for (let corner = 0; corner < garment.clothTriangles.length; corner += 3) {
    const [a, b, c] = garment.clothTriangles.subarray(corner, corner + 3);
    neighborSets[a].add(b).add(c);
    neighborSets[b].add(a).add(c);
    neighborSets[c].add(a).add(b);
  }
  const neighbors = neighborSets.map((neighborSet) => [...neighborSet]);
  clothNeighborsCache.set(garment, neighbors);
  return neighbors;
}

interface NeighborList {
  /** 정점마다 neighborVertices 에서 자기 이웃이 시작하는 위치. 끝은 다음 정점의 시작이다. */
  startOffsets: Uint32Array;
  neighborVertices: Uint32Array;
}

const neighborListCache = new WeakMap<GarmentModel, NeighborList>();

/** 반복 계산이 많은 곳에서 쓰는, 이웃을 한 줄로 이어 붙인 목록 */
function getClothNeighborList(garment: GarmentModel): NeighborList {
  const cached = neighborListCache.get(garment);
  if (cached) return cached;
  const neighbors = getClothNeighbors(garment);
  const startOffsets = new Uint32Array(neighbors.length + 1);
  neighbors.forEach((vertexNeighbors, vertex) => {
    startOffsets[vertex + 1] = startOffsets[vertex] + vertexNeighbors.length;
  });
  const neighborList = { startOffsets, neighborVertices: Uint32Array.from(neighbors.flat()) };
  neighborListCache.set(garment, neighborList);
  return neighborList;
}

const edgePreservingNeighborsCache = new WeakMap<GarmentModel, number[][]>();

/**
 * 밑단과 목선 같은 가장자리 정점은 가장자리를 따라 이어진 이웃만 갖는다.
 * 안쪽 이웃과 평균 내면 밑단이 말려 올라간다.
 */
function getEdgePreservingNeighbors(garment: GarmentModel): number[][] {
  const cached = edgePreservingNeighborsCache.get(garment);
  if (cached) return cached;
  const triangleCountByEdge = new Map<number, number>();
  const { clothTriangles, clothVertexCount } = garment;
  for (let corner = 0; corner < clothTriangles.length; corner += 3) {
    for (let side = 0; side < 3; side++) {
      const from = clothTriangles[corner + side];
      const to = clothTriangles[corner + ((side + 1) % 3)];
      const edgeKey = Math.min(from, to) * clothVertexCount + Math.max(from, to);
      triangleCountByEdge.set(edgeKey, (triangleCountByEdge.get(edgeKey) ?? 0) + 1);
    }
  }
  const edgeNeighbors = new Map<number, number[]>();
  for (const [edgeKey, triangleCount] of triangleCountByEdge) {
    if (triangleCount !== 1) continue;
    const from = Math.floor(edgeKey / clothVertexCount);
    const to = edgeKey % clothVertexCount;
    edgeNeighbors.set(from, [...(edgeNeighbors.get(from) ?? []), to]);
    edgeNeighbors.set(to, [...(edgeNeighbors.get(to) ?? []), from]);
  }
  const neighbors = getClothNeighbors(garment).map(
    (allNeighbors, vertex) => edgeNeighbors.get(vertex) ?? allNeighbors,
  );
  edgePreservingNeighborsCache.set(garment, neighbors);
  return neighbors;
}

/** 정점마다 가진 3차원 값을 이웃과 평균 내어 고르게 만든다. */
function smoothAcrossCloth(
  garment: GarmentModel,
  values: Float32Array,
  iterations: number,
): Float32Array {
  const { startOffsets, neighborVertices } = getClothNeighborList(garment);
  let current = values;
  for (let iteration = 0; iteration < iterations; iteration++) {
    const next = current.slice();
    for (let vertex = 0; vertex < garment.clothVertexCount; vertex++) {
      const firstNeighbor = startOffsets[vertex];
      const neighborEnd = startOffsets[vertex + 1];
      const neighborCount = neighborEnd - firstNeighbor;
      if (neighborCount === 0) continue;
      let sumX = 0;
      let sumY = 0;
      let sumZ = 0;
      for (let index = firstNeighbor; index < neighborEnd; index++) {
        const neighborStart = neighborVertices[index] * 3;
        sumX += current[neighborStart];
        sumY += current[neighborStart + 1];
        sumZ += current[neighborStart + 2];
      }
      const start = vertex * 3;
      next[start] = (current[start] + sumX / neighborCount) / 2;
      next[start + 1] = (current[start + 1] + sumY / neighborCount) / 2;
      next[start + 2] = (current[start + 2] + sumZ / neighborCount) / 2;
    }
    current = next;
  }
  return current;
}

function normalizeVectors(vectors: Float32Array): Float32Array {
  for (let start = 0; start < vectors.length; start += 3) {
    const length = Math.hypot(vectors[start], vectors[start + 1], vectors[start + 2]) || 1;
    for (let axis = 0; axis < 3; axis++) vectors[start + axis] /= length;
  }
  return vectors;
}

function limitDisplacement(
  originalPositions: Float32Array,
  movedPositions: Float32Array,
  maximumDistance: number,
): Float32Array {
  if (maximumDistance === Infinity) return movedPositions;
  for (let start = 0; start < movedPositions.length; start += 3) {
    const distance = Math.hypot(
      movedPositions[start] - originalPositions[start],
      movedPositions[start + 1] - originalPositions[start + 1],
      movedPositions[start + 2] - originalPositions[start + 2],
    );
    if (distance <= maximumDistance) continue;
    for (let axis = start; axis < start + 3; axis++) {
      movedPositions[axis] =
        originalPositions[axis] +
        ((movedPositions[axis] - originalPositions[axis]) * maximumDistance) / distance;
    }
  }
  return movedPositions;
}

/**
 * 옷을 표면 밖으로 밀어내되, 이동량을 이웃 정점과 나눠 옷감이 구겨지지 않게 한다.
 */
function pushClothOutside(
  garment: GarmentModel,
  clothPositions: Float32Array,
  clothPoseWeights: Float32Array,
  surface: LimbAwareSurface,
  clearance: number,
  minimumClearance: number,
  maximumPush = Infinity,
): Float32Array {
  const isSleeveVertex = (vertex: number) => sumArmWeight(clothPoseWeights, vertex) >= 0.5;
  const pushOutsideSurface = (positions: Float32Array, distance: number) => {
    surface.core.pushOutside(positions, distance, (vertex) => !isSleeveVertex(vertex));
    surface.arms.pushOutside(positions, distance, isSleeveVertex);
  };
  const pushedPositions = clothPositions.slice();
  pushOutsideSurface(pushedPositions, clearance);
  const pushes = smoothAcrossCloth(
    garment,
    pushedPositions.map((value, index) => value - clothPositions[index]),
    PUSH_SMOOTHING_ITERATIONS,
  );
  const smoothedPositions = clothPositions.map((value, index) => value + pushes[index]);
  pushOutsideSurface(smoothedPositions, minimumClearance);
  return limitDisplacement(clothPositions, smoothedPositions, maximumPush);
}

function findFoldedVertices(
  garment: GarmentModel,
  clothPositions: Float32Array,
  outwardDirections: Float32Array,
): Set<number> {
  const clothNormals = accumulateVertexNormals(clothPositions, [garment.clothTriangles]);
  const foldedVertices = new Set<number>();
  for (let vertex = 0; vertex < garment.clothVertexCount; vertex++) {
    const start = vertex * 3;
    const alignment =
      clothNormals[start] * outwardDirections[start] +
      clothNormals[start + 1] * outwardDirections[start + 1] +
      clothNormals[start + 2] * outwardDirections[start + 2];
    if (alignment < FOLD_COSINE) foldedVertices.add(vertex);
  }
  return foldedVertices;
}

/** 옷깃, 밑단 안감처럼 원래 접혀 있는 정점은 기본 체형에서 한 번만 찾아 둔다. */
const intentionalFoldsCache = new WeakMap<GarmentModel, Map<MannequinGender, Set<number>>>();

function getIntentionalFolds(
  bodyModel: BodyModel,
  gender: MannequinGender,
  garment: GarmentModel,
): Set<number> {
  const foldsByGender = intentionalFoldsCache.get(garment) ?? new Map();
  intentionalFoldsCache.set(garment, foldsByGender);
  const cached = foldsByGender.get(gender);
  if (cached) return cached;
  const { basePositions } = bodyModel.genders[gender];
  const baseNormals = accumulateVertexNormals(basePositions, [
    bodyModel.triangles,
    bodyModel.helperTriangles,
  ]);
  const folds = findFoldedVertices(
    garment,
    bindClothToBody(garment, basePositions),
    resolveOutwardDirections(garment, baseNormals),
  );
  foldsByGender.set(gender, folds);
  return folds;
}

/** 살이 접히는 체형에서 옷감까지 따라 접히지 않도록, 새로 접힌 부분만 팽팽하게 편다. */
function unfoldCrumpledCloth(
  garment: GarmentModel,
  clothPositions: Float32Array,
  outwardDirections: Float32Array,
  clothPoseWeights: Float32Array,
  intentionalFolds: Set<number>,
): void {
  const neighbors = getEdgePreservingNeighbors(garment);
  const expandByOneRing = (vertices: number[]) => [
    ...new Set(vertices.flatMap((vertex) => [vertex, ...neighbors[vertex]])),
  ];
  // 겨드랑이는 소매와 몸판이 만나 원래 꺾이는 곳이므로 펴지 않는다.
  const canUnfold = (vertex: number) =>
    !intentionalFolds.has(vertex) && sumArmWeight(clothPoseWeights, vertex) < 0.05;
  const crumpledVertices = [
    ...findFoldedVertices(garment, clothPositions, outwardDirections),
  ].filter(canUnfold);
  if (crumpledVertices.length === 0) return;
  const relaxedVertices = expandByOneRing(expandByOneRing(crumpledVertices)).filter(canUnfold);
  for (let iteration = 0; iteration < UNFOLD_ITERATIONS; iteration++) {
    for (const vertex of relaxedVertices) {
      for (let axis = 0; axis < 3; axis++) {
        let average = 0;
        for (const neighbor of neighbors[vertex]) average += clothPositions[neighbor * 3 + axis];
        clothPositions[vertex * 3 + axis] = average / neighbors[vertex].length;
      }
    }
  }
}

/** 옷 정점마다 몸에서 멀어지는 방향 */
function resolveOutwardDirections(garment: GarmentModel, bodyNormals: Float32Array): Float32Array {
  return normalizeVectors(
    smoothAcrossCloth(
      garment,
      transferFromBody(garment, bodyNormals, 3),
      DIRECTION_SMOOTHING_ITERATIONS,
    ),
  );
}

/**
 * 몸의 오목한 곳(가슴 아래, 등골)에 달라붙은 천을 바깥으로 띄워 자연스럽게 걸친다.
 * 바깥으로만 움직이므로 몸을 뚫지 않는다.
 */
function drapeOverHollows(
  garment: GarmentModel,
  clothPositions: Float32Array,
  outwardDirections: Float32Array,
  clothPoseWeights: Float32Array,
  drape: number,
): void {
  if (drape === 0) return;
  const { startOffsets, neighborVertices } = getClothNeighborList(garment);
  const liftRatios = new Float32Array(garment.clothVertexCount);
  for (let vertex = 0; vertex < garment.clothVertexCount; vertex++) {
    liftRatios[vertex] = drape * (1 - Math.min(1, sumArmWeight(clothPoseWeights, vertex)));
  }
  const lifts = new Float32Array(garment.clothVertexCount);
  for (let iteration = 0; iteration < DRAPE_ITERATIONS; iteration++) {
    for (let vertex = 0; vertex < garment.clothVertexCount; vertex++) {
      const firstNeighbor = startOffsets[vertex];
      const neighborEnd = startOffsets[vertex + 1];
      const neighborCount = neighborEnd - firstNeighbor;
      if (neighborCount === 0 || liftRatios[vertex] === 0) continue;
      let sumX = 0;
      let sumY = 0;
      let sumZ = 0;
      for (let index = firstNeighbor; index < neighborEnd; index++) {
        const neighborStart = neighborVertices[index] * 3;
        sumX += clothPositions[neighborStart];
        sumY += clothPositions[neighborStart + 1];
        sumZ += clothPositions[neighborStart + 2];
      }
      const start = vertex * 3;
      const outwardGap =
        (sumX / neighborCount - clothPositions[start]) * outwardDirections[start] +
        (sumY / neighborCount - clothPositions[start + 1]) * outwardDirections[start + 1] +
        (sumZ / neighborCount - clothPositions[start + 2]) * outwardDirections[start + 2];
      lifts[vertex] = Math.max(0, outwardGap) * liftRatios[vertex];
    }
    for (let vertex = 0; vertex < garment.clothVertexCount; vertex++) {
      if (lifts[vertex] === 0) continue;
      for (let axis = 0; axis < 3; axis++) {
        clothPositions[vertex * 3 + axis] += outwardDirections[vertex * 3 + axis] * lifts[vertex];
      }
    }
  }
}

/**
 * 팔과 나머지 몸을 나눈 표면. 소매는 팔하고만, 몸판은 몸통과 다리하고만 부딪힌다.
 * 나누지 않으면 내려온 손이 치마 옆선을 밀어낸다.
 */
interface LimbAwareSurface {
  core: SurfaceIndex;
  arms: SurfaceIndex;
}

function createLimbAwareSurface(
  positions: Float32Array,
  normals: Float32Array,
  triangles: ArrayLike<number> & Iterable<number>,
  armWeightOf: (vertex: number) => number,
): LimbAwareSurface {
  const vertices = [...new Set(triangles)];
  return {
    core: new SurfaceIndex(
      positions,
      normals,
      vertices.filter((vertex) => armWeightOf(vertex) < 0.5),
    ),
    arms: new SurfaceIndex(
      positions,
      normals,
      vertices.filter((vertex) => armWeightOf(vertex) >= 0.5),
    ),
  };
}

const bodySurfaceCache = new WeakMap<BodyShape, LimbAwareSurface>();

function getBodySurface(bodyModel: BodyModel, bodyShape: BodyShape): LimbAwareSurface {
  const cached = bodySurfaceCache.get(bodyShape);
  if (cached) return cached;
  const surface = createLimbAwareSurface(
    bodyShape.posedPositions,
    bodyShape.posedNormals,
    bodyModel.triangles,
    (vertex) => sumArmWeight(bodyModel.poseWeights, vertex),
  );
  bodySurfaceCache.set(bodyShape, surface);
  return surface;
}

export interface FitGarmentOptions {
  bodyModel: BodyModel;
  bodyShape: BodyShape;
  garment: GarmentModel;
  sizeSpec: GarmentSizeSpec;
  /** 0(몸에 붙음) ~ 1(천이 떠서 걸쳐짐) */
  drape?: number;
  /** 이 옷 안쪽에 먼저 입은 옷 */
  innerGarments?: FittedGarment[];
}

export function fitGarment({
  bodyModel,
  bodyShape,
  garment,
  sizeSpec,
  drape = 0,
  innerGarments = [],
}: FitGarmentOptions): FittedGarment {
  const clothPositions = bindClothToBody(garment, bodyShape.bindPositions);
  const clothPoseWeights = releaseStrayArmWeights(
    garment,
    transferFromBody(garment, bodyModel.poseWeights, POSE_BONES.length),
  );
  const outwardDirections = resolveOutwardDirections(garment, bodyShape.bindNormals);
  const bodicePanels = selectBodicePanels(garment, clothPoseWeights);
  const { chest: chestHeight, waist: waistHeight } = bodyShape.girthHeights;
  const neckHeight = chestHeight + (chestHeight - waistHeight);

  const intentionalFolds = getIntentionalFolds(bodyModel, bodyShape.gender, garment);
  unfoldCrumpledCloth(
    garment,
    clothPositions,
    outwardDirections,
    clothPoseWeights,
    intentionalFolds,
  );
  drapeOverHollows(garment, clothPositions, outwardDirections, clothPoseWeights, drape);

  applySizeSpec(
    clothPositions,
    outwardDirections,
    clothPoseWeights,
    resolveLoosenessByHeight(clothPositions, bodicePanels, bodyShape, sizeSpec),
    chestHeight,
    neckHeight,
  );

  let posedCloth = applyStandingPose(
    bodyModel,
    bodyShape.bindPositions,
    clothPositions,
    clothPoseWeights,
  );

  const pushOutsideBody = (clothPositions: Float32Array) =>
    pushClothOutside(
      garment,
      clothPositions,
      clothPoseWeights,
      getBodySurface(bodyModel, bodyShape),
      SKIN_CLEARANCE,
      -SKIN_PENETRATION_TOLERANCE,
    );
  posedCloth = pushOutsideBody(posedCloth);
  // 오목한 곳에서 밀려난 정점끼리 엇갈리면 면이 뒤집히므로, 펴서 다시 밀어낸다.
  unfoldCrumpledCloth(
    garment,
    posedCloth,
    resolveOutwardDirections(garment, bodyShape.posedNormals),
    clothPoseWeights,
    intentionalFolds,
  );
  posedCloth = pushOutsideBody(posedCloth);
  for (const inner of innerGarments) {
    const innerSurface = createLimbAwareSurface(
      inner.renderPositions,
      inner.renderNormals,
      inner.renderTriangles,
      (vertex) => inner.sleeveWeights[vertex],
    );
    posedCloth = pushClothOutside(
      garment,
      posedCloth,
      clothPoseWeights,
      innerSurface,
      LAYER_CLEARANCE,
      LAYER_CLEARANCE * 0.7,
      MAX_LAYER_PUSH,
    );
  }

  const clothNormals = accumulateVertexNormals(posedCloth, [garment.clothTriangles]);
  return {
    garment,
    renderPositions: spreadToRenderVertices(garment, posedCloth),
    renderNormals: spreadToRenderVertices(garment, clothNormals),
    renderTriangles: garment.renderTriangles,
    sleeveWeights: Float32Array.from(garment.renderVertexToCloth, (clothVertex) =>
      sumArmWeight(clothPoseWeights, clothVertex),
    ),
  };
}

function spreadToRenderVertices(garment: GarmentModel, clothValues: Float32Array): Float32Array {
  const spread = new Float32Array(garment.renderVertexToCloth.length * 3);
  for (let renderVertex = 0; renderVertex < garment.renderVertexToCloth.length; renderVertex++) {
    const clothStart = garment.renderVertexToCloth[renderVertex] * 3;
    spread[renderVertex * 3] = clothValues[clothStart];
    spread[renderVertex * 3 + 1] = clothValues[clothStart + 1];
    spread[renderVertex * 3 + 2] = clothValues[clothStart + 2];
  }
  return spread;
}

/**
 * 몸을 원통으로 보고 (방향 × 높이) 칸마다 겉옷이 덮고 있는지 기록한 지도.
 * 앞이 열린 겉옷의 틈이나 끈 하나만 지나가는 곳은 덮인 것으로 치지 않는다.
 */
function createCoverageMap(outer: FittedGarment) {
  const coveredCells = new Set<number>();
  const toCell = (x: number, y: number, z: number) => {
    const angle = (Math.atan2(x, z) + Math.PI) / (2 * Math.PI);
    const direction = Math.floor(angle * COVERAGE_DIRECTIONS) % COVERAGE_DIRECTIONS;
    return { direction, level: Math.floor(y / COVERAGE_CELL_HEIGHT) };
  };
  const toKey = (direction: number, level: number) =>
    (level + 512) * COVERAGE_DIRECTIONS + ((direction + COVERAGE_DIRECTIONS) % COVERAGE_DIRECTIONS);

  for (let corner = 0; corner < outer.renderTriangles.length; corner += 3) {
    const corners = outer.renderTriangles.subarray(corner, corner + 3);
    if (corners.some((vertex) => outer.sleeveWeights[vertex] > 0.3)) continue;
    for (let i = 0; i <= COVERAGE_SAMPLES; i++) {
      for (let j = 0; j <= COVERAGE_SAMPLES - i; j++) {
        const shares = [i, j, COVERAGE_SAMPLES - i - j];
        const sample = [0, 0, 0];
        corners.forEach((vertex, index) => {
          for (let axis = 0; axis < 3; axis++) {
            sample[axis] +=
              (outer.renderPositions[vertex * 3 + axis] * shares[index]) / COVERAGE_SAMPLES;
          }
        });
        const { direction, level } = toCell(sample[0], sample[1], sample[2]);
        coveredCells.add(toKey(direction, level));
      }
    }
  }

  return (x: number, y: number, z: number): boolean => {
    const { direction, level } = toCell(x, y, z);
    for (let turn = -OPENING_MARGIN_CELLS; turn <= OPENING_MARGIN_CELLS; turn++) {
      for (let rise = -1; rise <= 1; rise++) {
        if (!coveredCells.has(toKey(direction + turn, level + rise))) return false;
      }
    }
    return true;
  };
}

/**
 * 겉옷 밖으로 나온 안쪽 옷을 겉옷 바로 아래까지 눌러 넣는다.
 * 넓은 치마 위에 일자 코트를 입으면 치마가 눌리는 것과 같다.
 */
export function tuckUnderOuter(inner: FittedGarment, outer: FittedGarment): FittedGarment {
  const outerSurface = new SurfaceIndex(
    outer.renderPositions,
    outer.renderNormals,
    [...new Set(outer.renderTriangles)],
    TUCK_SEARCH_RADIUS,
  );
  const { garment } = inner;
  const renderPositions = TUCK_SMOOTHING_PASSES.reduce(
    (positions, smoothingIterations) =>
      tuckOnce({ ...inner, renderPositions: positions }, outer, outerSurface, smoothingIterations),
    inner.renderPositions,
  );
  return {
    ...inner,
    renderPositions,
    renderNormals: accumulateVertexNormals(renderPositions, [garment.renderTriangles]),
  };
}

function tuckOnce(
  { garment, renderPositions, renderTriangles }: FittedGarment,
  outer: FittedGarment,
  outerSurface: SurfaceIndex,
  smoothingIterations: number,
): Float32Array {
  const clothTucks = new Float32Array(garment.clothVertexCount * 3);
  for (const vertex of new Set(renderTriangles)) {
    const start = vertex * 3;
    const nearest = outerSurface.findNearestVertex(
      renderPositions[start],
      renderPositions[start + 1],
      renderPositions[start + 2],
    );
    if (nearest === -1) continue;
    const normal = outer.renderNormals.subarray(nearest * 3, nearest * 3 + 3);
    const offset = [0, 1, 2].map(
      (axis) => renderPositions[start + axis] - outer.renderPositions[nearest * 3 + axis],
    );
    const height = offset[0] * normal[0] + offset[1] * normal[1] + offset[2] * normal[2];
    if (height <= -TUCK_DEPTH) continue;
    const sidewaysDistance = Math.sqrt(Math.max(0, Math.hypot(...offset) ** 2 - height ** 2));
    if (sidewaysDistance > TUCK_SIDEWAYS_LIMIT) continue;
    const clothStart = garment.renderVertexToCloth[vertex] * 3;
    for (let axis = 0; axis < 3; axis++) {
      clothTucks[clothStart + axis] = -normal[axis] * (height + TUCK_DEPTH);
    }
  }
  const smoothTucks = smoothAcrossCloth(garment, clothTucks, smoothingIterations);
  return renderPositions.map(
    (value, index) =>
      value + smoothTucks[garment.renderVertexToCloth[Math.floor(index / 3)] * 3 + (index % 3)],
  );
}

/** 겉옷에 완전히 가려지는 안쪽 옷의 면을 지워, 겹친 천이 서로 뚫고 나오지 않게 한다. */
export function hideCoveredLayers(inner: FittedGarment, outer: FittedGarment): FittedGarment {
  const isCoveredByOuter = createCoverageMap(outer);
  const isHidden = (vertex: number) =>
    isCoveredByOuter(
      inner.renderPositions[vertex * 3],
      inner.renderPositions[vertex * 3 + 1],
      inner.renderPositions[vertex * 3 + 2],
    );
  const visibleTriangles: number[] = [];
  for (let corner = 0; corner < inner.renderTriangles.length; corner += 3) {
    const corners = inner.renderTriangles.subarray(corner, corner + 3);
    if (!corners.every(isHidden)) visibleTriangles.push(...corners);
  }
  return { ...inner, renderTriangles: Uint32Array.from(visibleTriangles) };
}

/** 옷에 덮인 피부를 안쪽으로 살짝 눌러 옷 밖으로 비치지 않게 한다. */
export function compressCoveredBody(bodyShape: BodyShape, garments: GarmentModel[]): Float32Array {
  const positions = bodyShape.posedPositions.slice();
  const coveredVertices = new Set(garments.flatMap((garment) => [...garment.coveredBodyVertices]));
  for (const vertex of coveredVertices) {
    for (let axis = 0; axis < 3; axis++) {
      positions[vertex * 3 + axis] -=
        bodyShape.posedNormals[vertex * 3 + axis] * COVERED_SKIN_DEPTH;
    }
  }
  return positions;
}
