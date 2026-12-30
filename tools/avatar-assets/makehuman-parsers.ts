import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** MakeHuman 원본 단위(데시미터)를 미터로 바꾼다. */
export const DECIMETERS_TO_METERS = 0.1;

export interface WavefrontMesh {
  positions: Float64Array;
  textureCoordinates: number[];
  faceGroups: Map<string, Array<{ vertices: number[]; uvs: number[] }>>;
}

export function parseWavefrontMesh(filePath: string): WavefrontMesh {
  const positions: number[] = [];
  const textureCoordinates: number[] = [];
  const faceGroups: WavefrontMesh['faceGroups'] = new Map();
  let currentGroupName = 'default';

  for (const line of readFileSync(filePath, 'utf8').split('\n')) {
    const tokens = line.trim().split(/\s+/);
    if (tokens[0] === 'v') {
      for (let axis = 1; axis <= 3; axis++)
        positions.push(Number(tokens[axis]) * DECIMETERS_TO_METERS);
    } else if (tokens[0] === 'vt') {
      textureCoordinates.push(Number(tokens[1]), Number(tokens[2]));
    } else if (tokens[0] === 'g' && tokens[1]) {
      currentGroupName = tokens[1];
    } else if (tokens[0] === 'f') {
      const corners = tokens.slice(1).map((corner) => corner.split('/'));
      const faces = faceGroups.get(currentGroupName) ?? [];
      faces.push({
        vertices: corners.map(([vertex]) => Number(vertex) - 1),
        uvs: corners.map(([, uv]) => (uv ? Number(uv) - 1 : -1)),
      });
      faceGroups.set(currentGroupName, faces);
    }
  }
  return { positions: Float64Array.from(positions), textureCoordinates, faceGroups };
}

/** .target 파일(정점별 이동량)을 전체 정점 크기의 배열로 읽는다. */
export function parseMorphTarget(filePath: string, vertexCount: number): Float64Array {
  const deltas = new Float64Array(vertexCount * 3);
  for (const line of readFileSync(filePath, 'utf8').split('\n')) {
    if (!line || line.startsWith('#')) continue;
    const [vertexIndex, x, y, z] = line.trim().split(/\s+/).map(Number);
    deltas[vertexIndex * 3] = x * DECIMETERS_TO_METERS;
    deltas[vertexIndex * 3 + 1] = y * DECIMETERS_TO_METERS;
    deltas[vertexIndex * 3 + 2] = z * DECIMETERS_TO_METERS;
  }
  return deltas;
}

export interface AxisScaleReference {
  firstVertex: number;
  secondVertex: number;
  referenceDistance: number;
}

export interface GarmentBinding {
  meshFilePath: string;
  /** x, y, z 축 순서 */
  axisScales: AxisScaleReference[];
  anchorVertices: number[];
  anchorWeights: number[];
  offsets: number[];
  hiddenBodyVertices: Set<number>;
}

/** .mhclo 파일(옷 정점이 몸의 어느 정점 3개를 따라가는지)을 읽는다. */
export function parseGarmentBinding(filePath: string): GarmentBinding {
  const axisScales: AxisScaleReference[] = [];
  const anchorVertices: number[] = [];
  const anchorWeights: number[] = [];
  const offsets: number[] = [];
  const hiddenBodyVertices = new Set<number>();
  let meshFileName = '';
  let section: 'header' | 'verts' | 'delete' = 'header';

  for (const rawLine of readFileSync(filePath, 'utf8').split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const tokens = line.split(/\s+/);

    if (tokens[0] === 'verts') {
      section = 'verts';
    } else if (tokens[0] === 'delete_verts') {
      section = 'delete';
    } else if (/^[xyz]_scale$/.test(tokens[0])) {
      axisScales['xyz'.indexOf(tokens[0][0])] = {
        firstVertex: Number(tokens[1]),
        secondVertex: Number(tokens[2]),
        referenceDistance: Number(tokens[3]) * DECIMETERS_TO_METERS,
      };
    } else if (tokens[0] === 'obj_file') {
      meshFileName = tokens.slice(1).join(' ');
    } else if (section === 'verts' && /^\d+$/.test(tokens[0])) {
      const values = tokens.map(Number);
      if (values.length === 1) {
        anchorVertices.push(values[0], values[0], values[0]);
        anchorWeights.push(1, 0, 0);
        offsets.push(0, 0, 0);
      } else {
        anchorVertices.push(values[0], values[1], values[2]);
        anchorWeights.push(values[3], values[4], values[5]);
        offsets.push(...values.slice(6, 9).map((value) => (value ?? 0) * DECIMETERS_TO_METERS));
      }
    } else if (section === 'delete' && /^\d/.test(tokens[0])) {
      for (let cursor = 0; cursor < tokens.length; cursor++) {
        const rangeStart = Number(tokens[cursor]);
        const isRange = tokens[cursor + 1] === '-';
        const rangeEnd = isRange ? Number(tokens[cursor + 2]) : rangeStart;
        for (let vertex = rangeStart; vertex <= rangeEnd; vertex++) hiddenBodyVertices.add(vertex);
        if (isRange) cursor += 2;
      }
    }
  }
  return {
    meshFilePath: join(dirname(filePath), meshFileName),
    axisScales,
    anchorVertices,
    anchorWeights,
    offsets,
    hiddenBodyVertices,
  };
}

export function fitGarmentToBody(
  binding: GarmentBinding,
  bodyPositions: ArrayLike<number>,
): Float64Array {
  const axisRatios = [0, 1, 2].map((axis) => {
    const scale = binding.axisScales[axis];
    if (!scale) return 1;
    return (
      Math.abs(
        bodyPositions[scale.firstVertex * 3 + axis] - bodyPositions[scale.secondVertex * 3 + axis],
      ) / scale.referenceDistance
    );
  });
  const fitted = new Float64Array(binding.anchorVertices.length);
  for (let vertex = 0; vertex < fitted.length / 3; vertex++) {
    for (let axis = 0; axis < 3; axis++) {
      let coordinate = binding.offsets[vertex * 3 + axis] * axisRatios[axis];
      for (let anchor = 0; anchor < 3; anchor++) {
        coordinate +=
          bodyPositions[binding.anchorVertices[vertex * 3 + anchor] * 3 + axis] *
          binding.anchorWeights[vertex * 3 + anchor];
      }
      fitted[vertex * 3 + axis] = coordinate;
    }
  }
  return fitted;
}
