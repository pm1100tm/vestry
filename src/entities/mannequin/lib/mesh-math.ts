/** 정점 법선을 면적 가중 평균으로 계산한다. */
export function accumulateVertexNormals(
  positions: ArrayLike<number>,
  triangleLists: Array<ArrayLike<number>>,
): Float32Array {
  const normals = new Float32Array(positions.length);
  for (const triangles of triangleLists) {
    for (let corner = 0; corner < triangles.length; corner += 3) {
      const a = triangles[corner] * 3;
      const b = triangles[corner + 1] * 3;
      const c = triangles[corner + 2] * 3;
      const abX = positions[b] - positions[a];
      const abY = positions[b + 1] - positions[a + 1];
      const abZ = positions[b + 2] - positions[a + 2];
      const acX = positions[c] - positions[a];
      const acY = positions[c + 1] - positions[a + 1];
      const acZ = positions[c + 2] - positions[a + 2];
      const normalX = abY * acZ - abZ * acY;
      const normalY = abZ * acX - abX * acZ;
      const normalZ = abX * acY - abY * acX;
      for (const start of [a, b, c]) {
        normals[start] += normalX;
        normals[start + 1] += normalY;
        normals[start + 2] += normalZ;
      }
    }
  }
  for (let start = 0; start < normals.length; start += 3) {
    const length = Math.hypot(normals[start], normals[start + 1], normals[start + 2]) || 1;
    normals[start] /= length;
    normals[start + 1] /= length;
    normals[start + 2] /= length;
  }
  return normals;
}

/** 닫힌 메시의 부피(m³) */
export function computeMeshVolume(
  positions: ArrayLike<number>,
  triangles: ArrayLike<number>,
): number {
  let sixfoldVolume = 0;
  for (let corner = 0; corner < triangles.length; corner += 3) {
    const a = triangles[corner] * 3;
    const b = triangles[corner + 1] * 3;
    const c = triangles[corner + 2] * 3;
    sixfoldVolume +=
      positions[a] * (positions[b + 1] * positions[c + 2] - positions[b + 2] * positions[c + 1]) -
      positions[a + 1] * (positions[b] * positions[c + 2] - positions[b + 2] * positions[c]) +
      positions[a + 2] * (positions[b] * positions[c + 1] - positions[b + 1] * positions[c]);
  }
  return sixfoldVolume / 6;
}

export function computeVerticalExtent(positions: ArrayLike<number>, vertices: ArrayLike<number>) {
  let lowest = Infinity;
  let highest = -Infinity;
  for (let index = 0; index < vertices.length; index++) {
    const height = positions[vertices[index] * 3 + 1];
    if (height < lowest) lowest = height;
    if (height > highest) highest = height;
  }
  return { lowest, highest };
}

type HorizontalPoint = [x: number, z: number];

/**
 * 줄자로 재듯 높이 y 의 수평 단면을 감싸는 볼록 껍질의 둘레를 구한다.
 * 오목한 부분(등골, 가슴 사이)은 줄자가 뜨는 것과 같은 결과가 된다.
 */
export function measureGirthAtHeight(
  positions: ArrayLike<number>,
  triangles: ArrayLike<number>,
  height: number,
): number {
  const sectionPoints: HorizontalPoint[] = [];
  for (let corner = 0; corner < triangles.length; corner += 3) {
    for (let edge = 0; edge < 3; edge++) {
      const start = triangles[corner + edge] * 3;
      const end = triangles[corner + ((edge + 1) % 3)] * 3;
      const startHeight = positions[start + 1] - height;
      const endHeight = positions[end + 1] - height;
      if (startHeight >= 0 === endHeight >= 0) continue;
      const ratio = startHeight / (startHeight - endHeight);
      sectionPoints.push([
        positions[start] + (positions[end] - positions[start]) * ratio,
        positions[start + 2] + (positions[end + 2] - positions[start + 2]) * ratio,
      ]);
    }
  }
  return computeConvexHullPerimeter(sectionPoints);
}

export function computeConvexHullPerimeter(points: HorizontalPoint[]): number {
  if (points.length < 3) return 0;
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (origin: HorizontalPoint, a: HorizontalPoint, b: HorizontalPoint) =>
    (a[0] - origin[0]) * (b[1] - origin[1]) - (a[1] - origin[1]) * (b[0] - origin[0]);
  const buildChain = (ordered: HorizontalPoint[]) => {
    const chain: HorizontalPoint[] = [];
    for (const point of ordered) {
      while (
        chain.length >= 2 &&
        turn(chain[chain.length - 2], chain[chain.length - 1], point) <= 0
      )
        chain.pop();
      chain.push(point);
    }
    chain.pop();
    return chain;
  };
  const hull = [...buildChain(sorted), ...buildChain([...sorted].reverse())];
  return hull.reduce((perimeter, point, index) => {
    const next = hull[(index + 1) % hull.length];
    return perimeter + Math.hypot(next[0] - point[0], next[1] - point[1]);
  }, 0);
}
