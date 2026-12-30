export type Vector3Tuple = [x: number, y: number, z: number];

/** 관절은 주변 정점들의 평균 위치로 정의되어 체형이 바뀌면 함께 움직인다. */
export function averageJointPosition(
  positions: ArrayLike<number>,
  jointVertices: number[],
): Vector3Tuple {
  const sum: Vector3Tuple = [0, 0, 0];
  for (const vertex of jointVertices) {
    sum[0] += positions[vertex * 3];
    sum[1] += positions[vertex * 3 + 1];
    sum[2] += positions[vertex * 3 + 2];
  }
  return [
    sum[0] / jointVertices.length,
    sum[1] / jointVertices.length,
    sum[2] / jointVertices.length,
  ];
}
