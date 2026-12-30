/**
 * 사실적인 인체 메시를 매장 마네킹처럼 다듬는다.
 *  - 이목구비가 있는 머리를 잘라내고, 원래 두상 크기를 따르는 매끈한 머리로 바꾼다.
 *  - 몸통의 세부 굴곡을 부드럽게 편다.
 * 체형 타깃을 적용한 위치에도 같은 함수를 쓰므로 체형이 바뀌어도 형태가 유지된다.
 */
type Vector3 = [x: number, y: number, z: number];
type Face = { vertices: number[] };

const HEAD_RING_COUNT = 24;
/** 정수리(0)에서 잰, 머리가 목과 만나기 시작하는 각도 */
const HEAD_START_POLAR_RADIANS = (150 * Math.PI) / 180;
const CUT_BELOW_CHIN_METERS = 0.012;
const TORSO_SMOOTHING_ITERATIONS = 4;
const PELVIS_SMOOTHING_ITERATIONS = 26;
const PELVIS_SMOOTHING_RADIUS_METERS = 0.1;
/** 세부 굴곡 반지름의 몇 배까지를 주변 표면으로 보고 곡면을 맞출지 */
const DETAIL_RING_RATIO = 1.75;

export interface MannequinStyler {
  /** 원본 정점 뒤에 새 머리 정점이 이어 붙는다. */
  styledVertexCount: number;
  styledFaces: Face[];
  stylePositions: (sourcePositions: Float64Array) => Float64Array;
}

export interface SurfaceDetail {
  centerVertex: number;
  radius: number;
}

export interface MannequinStylerOptions {
  neutralPositions: Float64Array;
  bodyFaces: Face[];
  /** 주변 곡면을 이어 메울 세부 굴곡 */
  detailsToFill: SurfaceDetail[];
  pelvisCenter: Vector3;
  rigWeights: Record<string, Array<[number, number]>>;
}

const readVertex = (positions: ArrayLike<number>, vertex: number): Vector3 => [
  positions[vertex * 3],
  positions[vertex * 3 + 1],
  positions[vertex * 3 + 2],
];
const subtract = (a: Vector3, b: Vector3): Vector3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const lengthOf = (v: Vector3) => Math.hypot(...v);
const normalize = (v: Vector3): Vector3 => {
  const length = lengthOf(v) || 1;
  return [v[0] / length, v[1] / length, v[2] / length];
};
const dot = (a: Vector3, b: Vector3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const smoothStep = (ratio: number) => {
  const clamped = Math.min(1, Math.max(0, ratio));
  return clamped * clamped * (3 - 2 * clamped);
};

function sumRigWeights(
  rigWeights: MannequinStylerOptions['rigWeights'],
  bonePattern: RegExp,
  vertexCount: number,
) {
  const weights = new Float64Array(vertexCount);
  for (const [boneName, entries] of Object.entries(rigWeights)) {
    if (!bonePattern.test(boneName)) continue;
    for (const [vertex, weight] of entries) weights[vertex] = Math.min(1, weights[vertex] + weight);
  }
  return weights;
}

/** 잘린 목의 가장자리를 이어진 순서대로 찾는다. */
function traceNeckLoop(remainingFaces: Face[], cutVertices: Set<number>): number[] {
  const directedEdges = new Set<string>();
  for (const { vertices } of remainingFaces) {
    vertices.forEach((vertex, index) =>
      directedEdges.add(`${vertex}>${vertices[(index + 1) % vertices.length]}`),
    );
  }
  const nextOnBoundary = new Map<number, number>();
  for (const edge of directedEdges) {
    const [from, to] = edge.split('>').map(Number);
    if (directedEdges.has(`${to}>${from}`)) continue;
    if (cutVertices.has(from) && cutVertices.has(to)) nextOnBoundary.set(from, to);
  }
  const start = nextOnBoundary.keys().next().value;
  if (start === undefined) throw new Error('목 절단면을 찾지 못했습니다.');
  const loop = [start];
  for (let vertex = nextOnBoundary.get(start); vertex !== undefined && vertex !== start;) {
    loop.push(vertex);
    vertex = nextOnBoundary.get(vertex);
    if (loop.length > nextOnBoundary.size) throw new Error('목 절단면이 닫혀 있지 않습니다.');
  }
  return loop;
}

export function createMannequinStyler({
  neutralPositions,
  bodyFaces,
  detailsToFill,
  pelvisCenter,
  rigWeights,
}: MannequinStylerOptions): MannequinStyler {
  const sourceVertexCount = neutralPositions.length / 3;
  const bodyVertices = [...new Set(bodyFaces.flatMap(({ vertices }) => vertices))];
  const jawWeights = sumRigWeights(rigWeights, /^jaw/, sourceVertexCount);
  const chinHeight = Math.min(
    ...bodyVertices.filter((v) => jawWeights[v] > 0.8).map((v) => neutralPositions[v * 3 + 1]),
  );
  const cutHeight = chinHeight - CUT_BELOW_CHIN_METERS;
  const isAboveCut = (vertex: number) => neutralPositions[vertex * 3 + 1] > cutHeight;

  const remainingFaces = bodyFaces.filter(({ vertices }) => !vertices.some(isAboveCut));
  const removedFaceVertices = new Set(
    bodyFaces
      .filter(({ vertices }) => vertices.some(isAboveCut))
      .flatMap(({ vertices }) => vertices),
  );
  const neckLoop = traceNeckLoop(remainingFaces, removedFaceVertices);

  const headVertices = bodyVertices.filter(isAboveCut);
  const headTop = Math.max(...headVertices.map((vertex) => neutralPositions[vertex * 3 + 1]));
  // 귀보다 위쪽에서만 폭과 깊이를 재야 귀와 코가 두상 크기에 섞이지 않는다.
  const craniumVertices = headVertices.filter(
    (vertex) => neutralPositions[vertex * 3 + 1] > chinHeight + (headTop - chinHeight) * 0.68,
  );
  const chinVertices = bodyVertices.filter(
    (vertex) => jawWeights[vertex] > 0.8 && neutralPositions[vertex * 3 + 1] < chinHeight + 0.004,
  );

  /** 정수리에서 턱으로 갈수록 좁아지는 달걀형 두상 */
  const createHeadSurface = (positions: Float64Array) => {
    const collect = (vertices: number[], axis: number) =>
      vertices.map((vertex) => positions[vertex * 3 + axis]);
    const top = Math.max(...collect(craniumVertices, 1));
    const chin = Math.min(...collect(chinVertices, 1));
    const front = Math.max(...collect(craniumVertices, 2));
    const back = Math.min(...collect(craniumVertices, 2));
    const halfWidth = Math.max(...collect(craniumVertices, 0)) * 1.08;
    const halfDepth = (front - back) / 2;
    const center: Vector3 = [0, chin + (top - chin) * 0.56, (front + back) / 2];
    return (polarAngle: number, azimuth: number): Vector3 => {
      const vertical = Math.cos(polarAngle);
      const horizontal = Math.sin(polarAngle);
      const descent = Math.max(0, -vertical);
      const taper = 1 - 0.2 * descent ** 1.4;
      return [
        halfWidth * horizontal * Math.sin(azimuth) * taper,
        center[1] + vertical * (vertical > 0 ? top - center[1] : center[1] - chin),
        center[2] + halfDepth * horizontal * Math.cos(azimuth) * taper + halfDepth * 0.2 * descent,
      ];
    };
  };

  const headVertexCount = HEAD_RING_COUNT * neckLoop.length + 1;
  const crownVertex = sourceVertexCount + headVertexCount - 1;
  const headVertexAt = (ring: number, column: number) =>
    ring < 0
      ? neckLoop[column % neckLoop.length]
      : sourceVertexCount + ring * neckLoop.length + (column % neckLoop.length);

  const headFaces: Face[] = [];
  for (let column = 0; column < neckLoop.length; column++) {
    for (let ring = 0; ring < HEAD_RING_COUNT; ring++) {
      // 목 가장자리의 진행 방향과 반대로 이어야 이웃 면과 앞뒤가 맞는다.
      headFaces.push({
        vertices: [
          headVertexAt(ring - 1, column + 1),
          headVertexAt(ring - 1, column),
          headVertexAt(ring, column),
          headVertexAt(ring, column + 1),
        ],
      });
    }
    headFaces.push({
      vertices: [
        crownVertex,
        headVertexAt(HEAD_RING_COUNT - 1, column + 1),
        headVertexAt(HEAD_RING_COUNT - 1, column),
      ],
    });
  }

  const buildHead = (positions: Float64Array): number[] => {
    const locateHeadPoint = createHeadSurface(positions);
    const loopPoints = neckLoop.map((vertex) => readVertex(positions, vertex));
    const loopCenterZ = loopPoints.reduce((sum, point) => sum + point[2], 0) / loopPoints.length;
    const headPositions: number[] = [];
    for (let ring = 0; ring < HEAD_RING_COUNT; ring++) {
      const progress = (ring + 1) / (HEAD_RING_COUNT + 1);
      const polarAngle = HEAD_START_POLAR_RADIANS * (1 - progress);
      const headShare = smoothStep(progress / 0.14);
      for (const loopPoint of loopPoints) {
        const azimuth = Math.atan2(loopPoint[0], loopPoint[2] - loopCenterZ);
        const headPoint = locateHeadPoint(polarAngle, azimuth);
        headPositions.push(
          ...loopPoint.map((value, axis) => value + (headPoint[axis] - value) * headShare),
        );
      }
    }
    headPositions.push(...locateHeadPoint(0, 0));
    return headPositions;
  };

  const styledFaces = [...remainingFaces, ...headFaces];
  const neighborsByVertex = collectNeighbors(styledFaces);
  const smoothTorso = createTorsoSmoother({
    neighborsByVertex,
    neutralPositions,
    pelvisCenter,
    rigWeights,
  });
  const fillDetails = createDetailFiller(bodyVertices, neutralPositions, detailsToFill);

  return {
    styledVertexCount: sourceVertexCount + headVertexCount,
    styledFaces,
    stylePositions: (sourcePositions) =>
      smoothTorso(
        fillDetails(Float64Array.from([...sourcePositions, ...buildHead(sourcePositions)])),
      ),
  };
}

function collectNeighbors(faces: Face[]): Map<number, number[]> {
  const neighborSets = new Map<number, Set<number>>();
  for (const { vertices } of faces) {
    vertices.forEach((vertex, index) => {
      const neighbors = neighborSets.get(vertex) ?? new Set<number>();
      neighbors.add(vertices[(index + 1) % vertices.length]);
      neighbors.add(vertices[(index + vertices.length - 1) % vertices.length]);
      neighborSets.set(vertex, neighbors);
    });
  }
  return new Map([...neighborSets].map(([vertex, neighbors]) => [vertex, [...neighbors]]));
}

function writeLaplacian(
  source: Float64Array,
  target: Float64Array,
  vertices: number[],
  neighborsByVertex: Map<number, number[]>,
) {
  for (const vertex of vertices) {
    const neighbors = neighborsByVertex.get(vertex)!;
    for (let axis = 0; axis < 3; axis++) {
      let average = 0;
      for (const neighbor of neighbors) average += source[neighbor * 3 + axis];
      target[vertex * 3 + axis] = average / neighbors.length - source[vertex * 3 + axis];
    }
  }
}

/** 연립방정식을 가우스 소거법으로 푼다. */
function solveLinearSystem(matrix: number[][], constants: number[]): number[] {
  const size = constants.length;
  const rows = matrix.map((row, index) => [...row, constants[index]]);
  for (let pivot = 0; pivot < size; pivot++) {
    const best = rows
      .slice(pivot)
      .reduce((bestRow, row) => (Math.abs(row[pivot]) > Math.abs(bestRow[pivot]) ? row : bestRow));
    const bestIndex = rows.indexOf(best);
    [rows[pivot], rows[bestIndex]] = [rows[bestIndex], rows[pivot]];
    for (let row = 0; row < size; row++) {
      if (row === pivot) continue;
      const factor = rows[row][pivot] / rows[pivot][pivot];
      for (let column = pivot; column <= size; column++) {
        rows[row][column] -= factor * rows[pivot][column];
      }
    }
  }
  return rows.map((row, index) => row[size] / row[index]);
}

const cross = (a: Vector3, b: Vector3): Vector3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/** 주변 표면에 이차 곡면을 맞추고, 튀어나오거나 파인 세부 굴곡을 그 곡면 위로 옮긴다. */
function createDetailFiller(
  bodyVertices: number[],
  neutralPositions: Float64Array,
  details: SurfaceDetail[],
) {
  const patches = details.map(({ centerVertex, radius }) => {
    const center = readVertex(neutralPositions, centerVertex);
    const distances = bodyVertices.map((vertex) => ({
      vertex,
      distance: lengthOf(subtract(readVertex(neutralPositions, vertex), center)),
    }));
    return {
      centerVertex,
      inner: distances
        .filter(({ distance }) => distance < radius)
        .map(({ vertex, distance }) => ({
          vertex,
          fillShare: 1 - smoothStep((distance / radius - 0.7) / 0.3),
        })),
      ring: distances
        .filter(({ distance }) => distance >= radius && distance < radius * DETAIL_RING_RATIO)
        .map(({ vertex }) => vertex),
    };
  });

  return (positions: Float64Array): Float64Array => {
    const filled = positions.slice();
    for (const { centerVertex, inner, ring } of patches) {
      const ringPoints = ring.map((vertex) => readVertex(positions, vertex));
      const origin = [0, 1, 2].map(
        (axis) => ringPoints.reduce((sum, point) => sum + point[axis], 0) / ringPoints.length,
      ) as Vector3;
      const centerPoint = readVertex(positions, centerVertex);
      const outward = normalize([
        centerPoint[0] - origin[0],
        0,
        Math.abs(centerPoint[2] - origin[2]) + 0.03,
      ]);
      const tangentU = normalize(cross([0, 1, 0], outward));
      const tangentV = cross(outward, tangentU);
      const toQuadraticTerms = (point: Vector3) => {
        const offset = subtract(point, origin);
        const u = dot(offset, tangentU) * 100;
        const v = dot(offset, tangentV) * 100;
        return { terms: [1, u, v, u * u, u * v, v * v], height: dot(offset, outward) };
      };
      const samples = ringPoints.map(toQuadraticTerms);
      const coefficients = solveLinearSystem(
        [0, 1, 2, 3, 4, 5].map((row) =>
          [0, 1, 2, 3, 4, 5].map((column) =>
            samples.reduce((sum, { terms }) => sum + terms[row] * terms[column], 0),
          ),
        ),
        [0, 1, 2, 3, 4, 5].map((row) =>
          samples.reduce((sum, { terms, height }) => sum + terms[row] * height, 0),
        ),
      );
      for (const { vertex, fillShare } of inner) {
        const { terms, height } = toQuadraticTerms(readVertex(positions, vertex));
        const surfaceHeight = terms.reduce(
          (sum, term, index) => sum + term * coefficients[index],
          0,
        );
        outward.forEach((value, axis) => {
          filled[vertex * 3 + axis] += value * (surfaceHeight - height) * fillShare;
        });
      }
    }
    return filled;
  };
}

interface TorsoSmootherOptions {
  neighborsByVertex: Map<number, number[]>;
  neutralPositions: Float64Array;
  pelvisCenter: Vector3;
  rigWeights: MannequinStylerOptions['rigWeights'];
}

/** 손과 발은 형태를 남기고 몸통만, 골반 주변은 조금 더 라플라시안 평활화한다. */
function createTorsoSmoother({
  neighborsByVertex,
  neutralPositions,
  pelvisCenter,
  rigWeights,
}: TorsoSmootherOptions) {
  const sourceVertexCount = neutralPositions.length / 3;
  const torsoWeights = sumRigWeights(
    rigWeights,
    /^(spine|pelvis|breast|root|clavicle|shoulder01|upperleg01|neck)/,
    sourceVertexCount,
  );
  const resolvePelvisStrength = (vertex: number) => {
    if (vertex >= sourceVertexCount) return 0;
    const distance = lengthOf(subtract(readVertex(neutralPositions, vertex), pelvisCenter));
    return 0.5 * smoothStep(1.6 - (1.6 * distance) / PELVIS_SMOOTHING_RADIUS_METERS);
  };
  const vertices = [...neighborsByVertex.keys()];
  const torsoStrengths = new Map(
    vertices.map((vertex) => [
      vertex,
      vertex < sourceVertexCount ? torsoWeights[vertex] * 0.5 : 0.3,
    ]),
  );
  const pelvisStrengths = new Map(
    vertices.map((vertex) => [vertex, resolvePelvisStrength(vertex)]),
  );

  const smooth = (positions: Float64Array, strengths: Map<number, number>, iterations: number) => {
    const movingVertices = vertices.filter((vertex) => strengths.get(vertex)! > 0.01);
    const smoothed = positions.slice();
    const laplacian = new Float64Array(positions.length);
    for (let iteration = 0; iteration < iterations; iteration++) {
      writeLaplacian(smoothed, laplacian, movingVertices, neighborsByVertex);
      for (const vertex of movingVertices) {
        for (let axis = 0; axis < 3; axis++) {
          smoothed[vertex * 3 + axis] += laplacian[vertex * 3 + axis] * strengths.get(vertex)!;
        }
      }
    }
    return smoothed;
  };

  return (positions: Float64Array): Float64Array =>
    smooth(
      smooth(positions, pelvisStrengths, PELVIS_SMOOTHING_ITERATIONS),
      torsoStrengths,
      TORSO_SMOOTHING_ITERATIONS,
    );
}
