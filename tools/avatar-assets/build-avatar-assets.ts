/**
 * MakeHuman 원본(바디 메시, 체형 타깃, 의류)을 브라우저용 바이너리로 변환한다.
 *
 *   node tools/avatar-assets/build-avatar-assets.ts <원본 폴더> [출력 폴더]
 *
 * 원본 폴더 구조: <원본>/body (makehuman/data 의 일부), <원본>/packs (압축을 푼 에셋 팩)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import sharp from 'sharp';
import { encodeBinaryContainer } from './binary-container.ts';
import { GARMENT_SOURCES } from './garment-catalog.ts';
import type { FabricWeave, GarmentSource } from './garment-sources.ts';
import {
  fitGarmentToBody,
  parseGarmentBinding,
  parseMorphTarget,
  parseWavefrontMesh,
} from './makehuman-parsers.ts';
import { createMannequinStyler } from './mannequin-styling.ts';

const [sourceArgument, outputArgument = 'public/avatar'] = process.argv.slice(2);
if (!sourceArgument) throw new Error('원본 폴더 경로를 첫 번째 인자로 넘겨 주세요.');
const sourceDirectory = resolve(sourceArgument);
const outputDirectory = resolve(outputArgument);
const bodySource = (relativePath: string) => join(sourceDirectory, 'body', relativePath);

/** 위치를 0.1mm 단위 정수로 저장한다. */
const POSITION_UNITS_PER_METER = 10_000;
const GENDERS = ['female', 'male'] as const;
type Gender = (typeof GENDERS)[number];

const POSE_BONES = [
  'body',
  'leftShoulder',
  'rightShoulder',
  'leftUpperArm',
  'rightUpperArm',
  'leftForearm',
  'rightForearm',
  'leftLeg',
  'rightLeg',
] as const;

const quantizePositions = (positions: ArrayLike<number>) =>
  Int16Array.from(positions as ArrayLike<number> & Iterable<number>, (value) =>
    Math.round(value * POSITION_UNITS_PER_METER),
  );

const addScaled = (base: Float64Array, delta: Float64Array, weight: number) =>
  base.map((value, index) => value + delta[index] * weight);

function resolvePoseBone(rigBoneName: string): (typeof POSE_BONES)[number] {
  const side = rigBoneName.endsWith('.R') ? 'right' : 'left';
  if (/^(clavicle|shoulder01)/.test(rigBoneName)) return `${side}Shoulder`;
  if (/^upperarm/.test(rigBoneName)) return `${side}UpperArm`;
  if (/^(lowerarm|wrist|finger|metacarpal)/.test(rigBoneName)) return `${side}Forearm`;
  if (/^(upperleg|lowerleg|foot|toe)/.test(rigBoneName)) return `${side}Leg`;
  return 'body';
}

function computeVertexNormals(positions: ArrayLike<number>, triangles: number[]): Float64Array {
  const normals = new Float64Array(positions.length);
  for (let corner = 0; corner < triangles.length; corner += 3) {
    const [a, b, c] = [triangles[corner] * 3, triangles[corner + 1] * 3, triangles[corner + 2] * 3];
    const ux = positions[b] - positions[a];
    const uy = positions[b + 1] - positions[a + 1];
    const uz = positions[b + 2] - positions[a + 2];
    const vx = positions[c] - positions[a];
    const vy = positions[c + 1] - positions[a + 1];
    const vz = positions[c + 2] - positions[a + 2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    for (const start of [a, b, c]) {
      normals[start] += nx;
      normals[start + 1] += ny;
      normals[start + 2] += nz;
    }
  }
  for (let vertex = 0; vertex < normals.length; vertex += 3) {
    const length = Math.hypot(normals[vertex], normals[vertex + 1], normals[vertex + 2]) || 1;
    normals[vertex] /= length;
    normals[vertex + 1] /= length;
    normals[vertex + 2] /= length;
  }
  return normals;
}

const triangulate = (faces: Array<{ vertices: number[] }>) =>
  faces.flatMap(({ vertices }) =>
    vertices
      .slice(2)
      .flatMap((_, index) => [vertices[0], vertices[index + 1], vertices[index + 2]]),
  );

// ───────────────────────────── 바디 ─────────────────────────────

const baseMesh = parseWavefrontMesh(bodySource('3dobjs/base.obj'));
const sourceVertexCount = baseMesh.positions.length / 3;
const rigWeights = JSON.parse(readFileSync(bodySource('rigs/default_weights.mhw'), 'utf8'))
  .weights as Record<string, Array<[number, number]>>;
const rig = JSON.parse(readFileSync(bodySource('rigs/default.mhskel'), 'utf8')) as {
  joints: Record<string, number[]>;
};
const loadTarget = (name: string) =>
  parseMorphTarget(bodySource(`targets/${name}.target`), sourceVertexCount);

/** 원본 메시에서 배꼽 중앙에 해당하는 정점 번호 */
const NAVEL_VERTEX = 4121;
const averagePosition = (vertices: number[]) =>
  [0, 1, 2].map(
    (axis) =>
      vertices.reduce((sum, v) => sum + baseMesh.positions[v * 3 + axis], 0) / vertices.length,
  ) as [number, number, number];

const leftHipCenter = averagePosition(rig.joints['upperleg01.L____head']);
const mannequinStyler = createMannequinStyler({
  neutralPositions: baseMesh.positions,
  bodyFaces: baseMesh.faceGroups.get('body')!,
  detailsToFill: [
    { centerVertex: rig.joints['breast.L____tail'][0], radius: 0.026 },
    { centerVertex: rig.joints['breast.R____tail'][0], radius: 0.026 },
    { centerVertex: NAVEL_VERTEX, radius: 0.026 },
  ],
  pelvisCenter: [0, leftHipCenter[1] - 0.06, leftHipCenter[2]],
  rigWeights,
});

interface GenderBody {
  positions: Float64Array;
  morphDeltas: Record<string, Float64Array>;
}

function buildGenderBody(gender: Gender): GenderBody {
  const unstyledBase = addScaled(
    addScaled(baseMesh.positions, loadTarget(`macrodetails/asian-${gender}-young`), 0.5),
    loadTarget(`macrodetails/caucasian-${gender}-young`),
    0.5,
  );
  const styledBase = mannequinStyler.stylePositions(unstyledBase);
  const universal = (muscle: string, weight: string) =>
    loadTarget(`macrodetails/universal-${gender}-young-${muscle}-${weight}`);
  const height = (level: 'min' | 'max') =>
    loadTarget(`macrodetails/height/${gender}-young-averagemuscle-averageweight-${level}height`);

  const rawMorphs: Record<string, Float64Array> = {
    shorter: height('min'),
    taller: height('max'),
    lighter: universal('averagemuscle', 'minweight'),
    heavier: universal('averagemuscle', 'maxweight'),
    softer: universal('minmuscle', 'maxweight'),
  };
  const measurementTargets: Record<string, string> = {
    chestSmaller: 'measure-bust-circ-decr',
    chestLarger: 'measure-bust-circ-incr',
    waistSmaller: 'measure-waist-circ-decr',
    waistLarger: 'measure-waist-circ-incr',
    hipsSmaller: 'measure-hips-circ-decr',
    hipsLarger: 'measure-hips-circ-incr',
  };
  for (const [morphName, targetName] of Object.entries(measurementTargets)) {
    rawMorphs[morphName] = loadTarget(`measure/${targetName}`);
  }

  const morphDeltas: Record<string, Float64Array> = {};
  for (const [morphName, rawDelta] of Object.entries(rawMorphs)) {
    const styledMorph = mannequinStyler.stylePositions(addScaled(unstyledBase, rawDelta, 1));
    morphDeltas[morphName] = styledMorph.map((value, index) => value - styledBase[index]);
  }
  return { positions: styledBase, morphDeltas };
}

const genderBodies = Object.fromEntries(
  GENDERS.map((gender) => [gender, buildGenderBody(gender)]),
) as Record<Gender, GenderBody>;

const poseWeights = new Float64Array(mannequinStyler.styledVertexCount * POSE_BONES.length);
for (const [rigBoneName, entries] of Object.entries(rigWeights)) {
  const boneIndex = POSE_BONES.indexOf(resolvePoseBone(rigBoneName));
  for (const [vertex, weight] of entries)
    poseWeights[vertex * POSE_BONES.length + boneIndex] += weight;
}
const armBoneIndices = POSE_BONES.flatMap((bone, index) =>
  /Arm|Forearm/.test(bone) ? [index] : [],
);
const armWeightOf = (vertex: number) =>
  armBoneIndices.reduce((sum, bone) => sum + poseWeights[vertex * POSE_BONES.length + bone], 0);

const visibleBodyFaces = mannequinStyler.styledFaces;
const visibleBodyTriangles = triangulate(visibleBodyFaces);

// ───────────────────────────── 의류 ─────────────────────────────

interface PreparedGarment {
  source: GarmentSource;
  binding: ReturnType<typeof parseGarmentBinding>;
  clothTriangles: number[];
  renderVertexToCloth: number[];
  uvs: number[];
  renderTriangles: number[];
  coveredBodyVertices: number[];
}

/** 몸 정점에서 바깥으로 쏜 광선이 옷에 닿으면 '옷에 덮인 정점'으로 본다. */
function findCoveredBodyVertices(
  bodyPositions: Float64Array,
  garmentPositions: Float64Array,
  garmentTriangles: number[],
  sleeveWeightOf: (clothVertex: number) => number,
): Set<number> {
  const MAX_COVER_DISTANCE = 0.1;
  const bodyNormals = computeVertexNormals(bodyPositions, visibleBodyTriangles);
  const candidateVertices = [...new Set(visibleBodyTriangles)];
  const covered = new Set<number>();
  const cellSize = 0.05;
  const trianglesByCell = new Map<string, number[]>();
  for (let corner = 0; corner < garmentTriangles.length; corner += 3) {
    const bounds = [0, 1, 2].map((axis) => {
      const values = [0, 1, 2].map(
        (offset) => garmentPositions[garmentTriangles[corner + offset] * 3 + axis],
      );
      return [
        Math.floor(Math.min(...values) / cellSize),
        Math.floor(Math.max(...values) / cellSize),
      ];
    });
    for (let x = bounds[0][0]; x <= bounds[0][1]; x++)
      for (let y = bounds[1][0]; y <= bounds[1][1]; y++)
        for (let z = bounds[2][0]; z <= bounds[2][1]; z++) {
          const key = `${x},${y},${z}`;
          const cell = trianglesByCell.get(key);
          if (cell) cell.push(corner);
          else trianglesByCell.set(key, [corner]);
        }
  }

  for (const vertex of candidateVertices) {
    const origin = [0, 1, 2].map(
      (axis) => bodyPositions[vertex * 3 + axis] - bodyNormals[vertex * 3 + axis] * 0.01,
    );
    const direction = [0, 1, 2].map((axis) => bodyNormals[vertex * 3 + axis]);
    const testedTriangles = new Set<number>();
    const armWeight = armWeightOf(vertex);
    for (let step = 0; step <= 1 && !covered.has(vertex); step += 0.125) {
      const cell = [0, 1, 2]
        .map((axis) =>
          Math.floor(
            (origin[axis] + direction[axis] * step * (MAX_COVER_DISTANCE + 0.01)) / cellSize,
          ),
        )
        .join(',');
      for (const corner of trianglesByCell.get(cell) ?? []) {
        if (testedTriangles.has(corner)) continue;
        testedTriangles.add(corner);
        // 팔에서 쏜 광선이 몸판에 닿은 것은 팔이 옷에 덮인 것이 아니다.
        if (Math.abs(sleeveWeightOf(garmentTriangles[corner]) - armWeight) > 0.75) continue;
        const distance = intersectRayWithTriangle(
          origin,
          direction,
          garmentPositions,
          garmentTriangles,
          corner,
        );
        if (distance !== null && distance < MAX_COVER_DISTANCE + 0.01) {
          covered.add(vertex);
          break;
        }
      }
    }
  }
  return covered;
}

function intersectRayWithTriangle(
  origin: number[],
  direction: number[],
  positions: Float64Array,
  triangles: number[],
  corner: number,
): number | null {
  const point = (offset: number) => {
    const start = triangles[corner + offset] * 3;
    return [positions[start], positions[start + 1], positions[start + 2]];
  };
  const subtract = (a: number[], b: number[]) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a: number[], b: number[]) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const origin0 = point(0);
  const edge1 = subtract(point(1), origin0);
  const edge2 = subtract(point(2), origin0);
  const p = cross(direction, edge2);
  const determinant = dot(edge1, p);
  if (Math.abs(determinant) < 1e-12) return null;
  const toOrigin = subtract(origin, origin0);
  const u = dot(toOrigin, p) / determinant;
  if (u < 0 || u > 1) return null;
  const q = cross(toOrigin, edge1);
  const v = dot(direction, q) / determinant;
  if (v < 0 || u + v > 1) return null;
  const distance = dot(edge2, q) / determinant;
  return distance > 0 ? distance : null;
}

const bodyNeighbors = new Map<number, Set<number>>();
for (const { vertices } of visibleBodyFaces) {
  for (const vertex of vertices) {
    const neighbors = bodyNeighbors.get(vertex) ?? new Set<number>();
    vertices.forEach((neighbor) => neighbors.add(neighbor));
    bodyNeighbors.set(vertex, neighbors);
  }
}

const erodeByOneRing = (vertices: Set<number>) =>
  new Set(
    [...vertices].filter((vertex) =>
      [...(bodyNeighbors.get(vertex) ?? [])].every((n) => vertices.has(n)),
    ),
  );

function prepareGarment(source: GarmentSource): PreparedGarment {
  const bindingPath = join(sourceDirectory, 'packs', source.bindingPath);
  const binding = parseGarmentBinding(bindingPath);
  const mesh = parseWavefrontMesh(binding.meshFilePath);
  let faces = [...mesh.faceGroups.values()].flat();

  if (source.keepOnly) {
    const fitted = fitGarmentToBody(binding, genderBodies.male.positions);
    faces = keepConnectedPart(faces, fitted, source.keepOnly);
  }

  const renderVertexIds = new Map<string, number>();
  const renderVertexToCloth: number[] = [];
  const uvs: number[] = [];
  const renderTriangles: number[] = [];
  const registerRenderVertex = (vertex: number, uv: number) => {
    const key = `${vertex}/${uv}`;
    let renderVertex = renderVertexIds.get(key);
    if (renderVertex === undefined) {
      renderVertex = renderVertexToCloth.length;
      renderVertexIds.set(key, renderVertex);
      renderVertexToCloth.push(vertex);
      uvs.push(mesh.textureCoordinates[uv * 2] ?? 0, mesh.textureCoordinates[uv * 2 + 1] ?? 0);
    }
    return renderVertex;
  };
  for (const { vertices, uvs: faceUvs } of faces) {
    const corners = vertices.map((vertex, index) => registerRenderVertex(vertex, faceUvs[index]));
    for (let index = 2; index < corners.length; index++) {
      renderTriangles.push(corners[0], corners[index - 1], corners[index]);
    }
  }
  const clothTriangles = triangulate(faces);

  const coveredByGender = GENDERS.map((gender) => {
    const { positions } = genderBodies[gender];
    return findCoveredBodyVertices(
      positions,
      fitGarmentToBody(binding, positions),
      clothTriangles,
      (clothVertex) => armWeightOf(binding.anchorVertices[clothVertex * 3]),
    );
  });
  const covered = new Set(
    [...coveredByGender[0]].filter((vertex) => coveredByGender[1].has(vertex)),
  );

  return {
    source,
    binding,
    clothTriangles,
    renderVertexToCloth,
    uvs,
    renderTriangles,
    coveredBodyVertices: [...erodeByOneRing(erodeByOneRing(covered))],
  };
}

/** 상하의가 한 메시에 들어 있는 원본에서 연결된 조각 단위로 상의 또는 하의만 고른다. */
function keepConnectedPart(
  faces: Array<{ vertices: number[]; uvs: number[] }>,
  positions: Float64Array,
  part: 'aboveWaist' | 'belowWaist',
) {
  const WAIST_HEIGHT_FROM_MESH_ORIGIN = 0.12;
  const parents = Array.from({ length: positions.length / 3 }, (_, index) => index);
  const findRoot = (vertex: number): number => {
    while (parents[vertex] !== vertex) vertex = parents[vertex] = parents[parents[vertex]];
    return vertex;
  };
  for (const { vertices } of faces) {
    for (const vertex of vertices) parents[findRoot(vertex)] = findRoot(vertices[0]);
  }
  const heightSums = new Map<number, { sum: number; count: number }>();
  for (let vertex = 0; vertex < parents.length; vertex++) {
    const entry = heightSums.get(findRoot(vertex)) ?? { sum: 0, count: 0 };
    entry.sum += positions[vertex * 3 + 1];
    entry.count += 1;
    heightSums.set(findRoot(vertex), entry);
  }
  return faces.filter(({ vertices }) => {
    const { sum, count } = heightSums.get(findRoot(vertices[0]))!;
    const isAboveWaist = sum / count > WAIST_HEIGHT_FROM_MESH_ORIGIN;
    return part === 'aboveWaist' ? isAboveWaist : !isAboveWaist;
  });
}

const preparedGarments = GARMENT_SOURCES.map((source) => {
  console.log('의류 준비:', source.garmentId);
  return prepareGarment(source);
});

// ─────────────── 쓰이는 바디 정점만 남겨 번호 다시 매기기 ───────────────

const ARM_JOINTS = {
  leftShoulder: 'upperarm01.L____head',
  rightShoulder: 'upperarm01.R____head',
  leftElbow: 'lowerarm01.L____head',
  rightElbow: 'lowerarm01.R____head',
  leftWrist: 'wrist.L____head',
  rightWrist: 'wrist.R____head',
  leftHip: 'upperleg01.L____head',
  rightHip: 'upperleg01.R____head',
  leftKnee: 'lowerleg01.L____head',
  neckBase: 'neck01____head',
} as const;

/** 옷이 기준으로 삼는 보조 면. 화면에는 그리지 않고 바깥 방향을 구할 때만 쓴다. */
const helperTriangles = triangulate([
  ...baseMesh.faceGroups.get('helper-tights')!,
  ...baseMesh.faceGroups.get('helper-skirt')!,
]);

const usedVertices = new Set<number>([...visibleBodyTriangles, ...helperTriangles]);
for (const { binding } of preparedGarments) {
  binding.anchorVertices.forEach((vertex) => usedVertices.add(vertex));
  binding.axisScales.forEach((scale) =>
    usedVertices.add(scale.firstVertex).add(scale.secondVertex),
  );
}
for (const jointName of Object.values(ARM_JOINTS))
  rig.joints[jointName].forEach((v) => usedVertices.add(v));

const keptVertices = [...usedVertices].sort((a, b) => a - b);
const compactIndexOf = new Map(keptVertices.map((vertex, index) => [vertex, index]));
const toCompact = (vertex: number) => compactIndexOf.get(vertex)!;
const pickKept = (values: Float64Array) => {
  const picked = new Float64Array(keptVertices.length * 3);
  keptVertices.forEach((vertex, index) => {
    for (let axis = 0; axis < 3; axis++) picked[index * 3 + axis] = values[vertex * 3 + axis];
  });
  return picked;
};

const compactPoseWeights = new Uint8Array(keptVertices.length * POSE_BONES.length);
keptVertices.forEach((vertex, index) => {
  const weights = POSE_BONES.map((_, bone) => poseWeights[vertex * POSE_BONES.length + bone]);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  weights.forEach((weight, bone) => {
    compactPoseWeights[index * POSE_BONES.length + bone] = Math.round(
      255 * (total > 0 ? weight / total : bone === 0 ? 1 : 0),
    );
  });
});

const NEGLIGIBLE_DELTA = 0.5 / POSITION_UNITS_PER_METER;
const bodyArrays: Record<string, Int16Array | Uint16Array | Uint8Array> = {
  triangles: Uint16Array.from(visibleBodyTriangles, toCompact),
  helperTriangles: Uint16Array.from(helperTriangles, toCompact),
  poseWeights: compactPoseWeights,
};
for (const gender of GENDERS) {
  bodyArrays[`${gender}.positions`] = quantizePositions(pickKept(genderBodies[gender].positions));
  for (const [morphName, deltas] of Object.entries(genderBodies[gender].morphDeltas)) {
    const compactDeltas = pickKept(deltas);
    const movedVertices: number[] = [];
    for (let vertex = 0; vertex < keptVertices.length; vertex++) {
      const isMoved = [0, 1, 2].some(
        (axis) => Math.abs(compactDeltas[vertex * 3 + axis]) > NEGLIGIBLE_DELTA,
      );
      if (isMoved) movedVertices.push(vertex);
    }
    bodyArrays[`${gender}.${morphName}.vertices`] = Uint16Array.from(movedVertices);
    bodyArrays[`${gender}.${morphName}.deltas`] = quantizePositions(
      movedVertices.flatMap((vertex) => [0, 1, 2].map((axis) => compactDeltas[vertex * 3 + axis])),
    );
  }
}

mkdirSync(join(outputDirectory, 'garments'), { recursive: true });
writeFileSync(
  join(outputDirectory, 'body.bin'),
  encodeBinaryContainer(
    {
      vertexCount: keptVertices.length,
      positionUnitsPerMeter: POSITION_UNITS_PER_METER,
      poseBones: POSE_BONES,
      joints: Object.fromEntries(
        Object.entries(ARM_JOINTS).map(([jointName, rigJoint]) => [
          jointName,
          rig.joints[rigJoint].map(toCompact),
        ]),
      ),
    },
    bodyArrays,
  ),
);

// ───────────────────────── 의류 파일 쓰기 ─────────────────────────

const TEXTURE_SIZE = 1024;

async function writeTintableTexture(sourcePath: string, targetPath: string) {
  const { data, info } = await sharp(sourcePath)
    .flatten({ background: '#808080' })
    .resize(TEXTURE_SIZE, TEXTURE_SIZE, { fit: 'fill' })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const histogram = new Uint32Array(256);
  for (let index = 0; index < data.length; index += info.channels) {
    if (data[index] > 4 && data[index] < 251) histogram[data[index]] += 1;
  }
  const samples = histogram.reduce((sum, count) => sum + count, 0) || 1;
  let cumulative = 0;
  let median = 128;
  for (let level = 0; level < 256; level++) {
    cumulative += histogram[level];
    if (cumulative >= samples / 2) {
      median = level;
      break;
    }
  }
  // 중간 밝기를 거의 흰색으로 끌어올려, 곱해지는 상품 색상이 화면 색상과 일치하게 한다.
  const TARGET_LEVEL = 218;
  const contrast = Math.min(1.1, 70 / Math.max(24, median));
  const output = Buffer.alloc((data.length / info.channels) * 3);
  for (let index = 0, pixel = 0; index < data.length; index += info.channels, pixel++) {
    const level = Math.max(60, Math.min(255, TARGET_LEVEL + (data[index] - median) * contrast));
    output.fill(level, pixel * 3, pixel * 3 + 3);
  }
  await sharp(output, { raw: { width: info.width, height: info.height, channels: 3 } })
    .webp({ quality: 82 })
    .toFile(targetPath);
}

/** 노멀맵이 없는 옷이 비닐처럼 보이지 않게 실의 높낮이로 직물 결을 만든다. */
async function writeFabricNormalTexture(fabricWeave: FabricWeave, targetPath: string) {
  const THREADS_PER_TEXTURE = 170;
  const NORMAL_STRENGTH = fabricWeave === 'twill' ? 0.16 : 0.12;
  const threadSize = TEXTURE_SIZE / THREADS_PER_TEXTURE;
  const heightAt = (x: number, y: number) => {
    if (fabricWeave === 'twill')
      return Math.sin(((x + y) / (threadSize * 1.5)) * Math.PI * 2) * 0.5;
    const isWarpOnTop = (Math.floor(x / threadSize) + Math.floor(y / threadSize)) % 2 === 0;
    const across = ((isWarpOnTop ? x : y) % threadSize) / threadSize;
    return Math.sin(across * Math.PI);
  };
  const pixels = Buffer.alloc(TEXTURE_SIZE * TEXTURE_SIZE * 3);
  for (let y = 0; y < TEXTURE_SIZE; y++) {
    for (let x = 0; x < TEXTURE_SIZE; x++) {
      const slopeX = (heightAt(x + 1, y) - heightAt(x + TEXTURE_SIZE - 1, y)) * NORMAL_STRENGTH;
      const slopeY = (heightAt(x, y + 1) - heightAt(x, y + TEXTURE_SIZE - 1)) * NORMAL_STRENGTH;
      const length = Math.hypot(slopeX, slopeY, 1);
      const start = (y * TEXTURE_SIZE + x) * 3;
      pixels[start] = Math.round(127.5 + (-slopeX / length) * 127.5);
      pixels[start + 1] = Math.round(127.5 + (-slopeY / length) * 127.5);
      pixels[start + 2] = Math.round(127.5 + (1 / length) * 127.5);
    }
  }
  await sharp(pixels, { raw: { width: TEXTURE_SIZE, height: TEXTURE_SIZE, channels: 3 } })
    .webp({ quality: 85 })
    .toFile(targetPath);
}

const credits: string[] = [];
for (const garment of preparedGarments) {
  const { source, binding } = garment;
  const packDirectory = dirname(join(sourceDirectory, 'packs', source.bindingPath));
  const garmentPath = (suffix: string) =>
    join(outputDirectory, 'garments', `${source.garmentId}${suffix}`);
  const clothVertexCount = binding.anchorVertices.length / 3;

  if (source.diffuseTexture) {
    const texturePath = join(packDirectory, source.diffuseTexture);
    if (!existsSync(texturePath)) throw new Error(`텍스처 없음: ${texturePath}`);
    if (source.textureMode === 'tintable')
      await writeTintableTexture(texturePath, garmentPath('.color.webp'));
    else {
      await sharp(texturePath)
        .flatten({ background: '#808080' })
        .resize(TEXTURE_SIZE, TEXTURE_SIZE, { fit: 'fill' })
        .webp({ quality: 85 })
        .toFile(garmentPath('.color.webp'));
    }
  }
  if (source.normalTexture) {
    await sharp(join(packDirectory, source.normalTexture))
      .flatten({ background: '#8080ff' })
      .resize(TEXTURE_SIZE, TEXTURE_SIZE, { fit: 'fill' })
      .webp({ quality: 88 })
      .toFile(garmentPath('.normal.webp'));
  } else if (source.fabricWeave) {
    await writeFabricNormalTexture(source.fabricWeave, garmentPath('.normal.webp'));
  }

  writeFileSync(
    garmentPath('.bin'),
    encodeBinaryContainer(
      {
        garmentId: source.garmentId,
        clothVertexCount,
        hasColorTexture: Boolean(source.diffuseTexture),
        hasNormalTexture: Boolean(source.normalTexture ?? source.fabricWeave),
        isTintable: source.textureMode === 'tintable',
        axisScales: binding.axisScales.map((scale) => ({
          firstVertex: toCompact(scale.firstVertex),
          secondVertex: toCompact(scale.secondVertex),
          referenceDistance: scale.referenceDistance,
        })),
      },
      {
        anchorVertices: Uint16Array.from(binding.anchorVertices, toCompact),
        anchorWeights: Float32Array.from(binding.anchorWeights),
        offsets: Float32Array.from(binding.offsets),
        clothTriangles: Uint32Array.from(garment.clothTriangles),
        renderVertexToCloth: Uint32Array.from(garment.renderVertexToCloth),
        uvs: Float32Array.from(garment.uvs),
        renderTriangles: Uint32Array.from(garment.renderTriangles),
        coveredBodyVertices: Uint16Array.from(garment.coveredBodyVertices, toCompact),
      },
    ),
  );
  const originalName = source.bindingPath.split('/').at(-1)!.replace('.mhclo', '');
  credits.push(`| ${source.garmentId} | ${originalName} | ${source.author} | ${source.license} |`);
}

writeFileSync(
  join(outputDirectory, 'CREDITS.txt'),
  `# 3D 에셋 출처

바디 메시와 체형 타깃: MakeHuman (www.makehumancommunity.org), CC0 1.0

의류 메시와 텍스처: MakeHuman Community Assets
(https://static.makehumancommunity.org/assets/assetpacks.html).
웹용으로 용량을 줄이고 색을 바꿀 수 있게 텍스처를 가공했다.

| 파일 | 원본 이름 | 저작자 | 라이선스 |
| --- | --- | --- | --- |
${credits.join('\n')}

- CC0 1.0: https://creativecommons.org/publicdomain/zero/1.0/
- CC BY 3.0: https://creativecommons.org/licenses/by/3.0/
- CC BY 4.0: https://creativecommons.org/licenses/by/4.0/
- CC BY (버전 표기 없음): 원본에 "CC-BY" 로만 적혀 있다.
`,
);
console.log(`바디 정점 ${keptVertices.length}개, 의류 ${preparedGarments.length}벌 변환 완료`);
