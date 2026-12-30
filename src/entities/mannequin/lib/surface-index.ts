/** 가장 가까운 표면 정점을 빠르게 찾기 위한 균일 격자 */
export class SurfaceIndex {
  private readonly positions: ArrayLike<number>;
  private readonly normals: ArrayLike<number>;
  private readonly cellSize: number;
  /** 격자의 시작 칸과 축별 칸 수. 바깥을 한 칸 비워 두어 이웃 칸을 볼 때 경계를 넘지 않는다. */
  private readonly firstCell: number[];
  private readonly cellCounts: number[];
  /** 칸마다 첫 정점, 정점마다 같은 칸의 다음 정점. 없으면 -1 */
  private readonly firstVertexByCell: Int32Array;
  private readonly nextVertexInCell: Int32Array;

  constructor(
    positions: ArrayLike<number>,
    normals: ArrayLike<number>,
    vertices: number[],
    cellSize = 0.03,
  ) {
    this.positions = positions;
    this.normals = normals;
    this.cellSize = cellSize;
    const lowestCell = [Infinity, Infinity, Infinity];
    const highestCell = [-Infinity, -Infinity, -Infinity];
    for (const vertex of vertices) {
      for (let axis = 0; axis < 3; axis++) {
        const cell = Math.floor(positions[vertex * 3 + axis] / cellSize);
        if (cell < lowestCell[axis]) lowestCell[axis] = cell;
        if (cell > highestCell[axis]) highestCell[axis] = cell;
      }
    }
    const isEmpty = vertices.length === 0;
    this.firstCell = lowestCell.map((cell) => (isEmpty ? 0 : cell - 1));
    this.cellCounts = highestCell.map((cell, axis) => (isEmpty ? 0 : cell - lowestCell[axis] + 3));
    const [countX, countY, countZ] = this.cellCounts;
    this.firstVertexByCell = new Int32Array(countX * countY * countZ).fill(-1);
    this.nextVertexInCell = new Int32Array(positions.length / 3).fill(-1);
    // 뒤에서부터 넣어 같은 칸에서는 앞 정점을 먼저 보게 한다.
    for (let index = vertices.length - 1; index >= 0; index--) {
      const vertex = vertices[index];
      const cell = this.toCellIndex(
        this.toCellCoordinate(positions[vertex * 3], 0),
        this.toCellCoordinate(positions[vertex * 3 + 1], 1),
        this.toCellCoordinate(positions[vertex * 3 + 2], 2),
      );
      this.nextVertexInCell[vertex] = this.firstVertexByCell[cell];
      this.firstVertexByCell[cell] = vertex;
    }
  }

  private toCellCoordinate(coordinate: number, axis: number) {
    return Math.floor(coordinate / this.cellSize) - this.firstCell[axis];
  }

  private toCellIndex(cellX: number, cellY: number, cellZ: number) {
    return (cellX * this.cellCounts[1] + cellY) * this.cellCounts[2] + cellZ;
  }

  /** 반경(셀 크기) 안에서 가장 가까운 정점. 없으면 -1 */
  findNearestVertex(x: number, y: number, z: number): number {
    const { positions, nextVertexInCell, firstVertexByCell } = this;
    const [countX, countY, countZ] = this.cellCounts;
    const centerX = this.toCellCoordinate(x, 0);
    const centerY = this.toCellCoordinate(y, 1);
    const centerZ = this.toCellCoordinate(z, 2);
    let nearestVertex = -1;
    let nearestDistance = this.cellSize * this.cellSize;
    for (let cellX = Math.max(0, centerX - 1); cellX <= centerX + 1 && cellX < countX; cellX++) {
      for (let cellY = Math.max(0, centerY - 1); cellY <= centerY + 1 && cellY < countY; cellY++) {
        for (
          let cellZ = Math.max(0, centerZ - 1);
          cellZ <= centerZ + 1 && cellZ < countZ;
          cellZ++
        ) {
          let vertex = firstVertexByCell[this.toCellIndex(cellX, cellY, cellZ)];
          for (; vertex !== -1; vertex = nextVertexInCell[vertex]) {
            const offsetX = positions[vertex * 3] - x;
            const offsetY = positions[vertex * 3 + 1] - y;
            const offsetZ = positions[vertex * 3 + 2] - z;
            const distance = offsetX * offsetX + offsetY * offsetY + offsetZ * offsetZ;
            if (distance < nearestDistance) {
              nearestDistance = distance;
              nearestVertex = vertex;
            }
          }
        }
      }
    }
    return nearestVertex;
  }

  /** 표면보다 clearance 만큼 바깥에 있도록, 대상으로 고른 정점들을 밀어낸다. */
  pushOutside(
    targetPositions: Float32Array,
    clearance: number,
    isTarget: (vertex: number) => boolean,
  ): void {
    for (let start = 0; start < targetPositions.length; start += 3) {
      if (!isTarget(start / 3)) continue;
      const nearest = this.findNearestVertex(
        targetPositions[start],
        targetPositions[start + 1],
        targetPositions[start + 2],
      );
      if (nearest === -1) continue;
      const normalX = this.normals[nearest * 3];
      const normalY = this.normals[nearest * 3 + 1];
      const normalZ = this.normals[nearest * 3 + 2];
      const signedDistance =
        (targetPositions[start] - this.positions[nearest * 3]) * normalX +
        (targetPositions[start + 1] - this.positions[nearest * 3 + 1]) * normalY +
        (targetPositions[start + 2] - this.positions[nearest * 3 + 2]) * normalZ;
      if (signedDistance >= clearance) continue;
      const pushDistance = clearance - signedDistance;
      targetPositions[start] += normalX * pushDistance;
      targetPositions[start + 1] += normalY * pushDistance;
      targetPositions[start + 2] += normalZ * pushDistance;
    }
  }
}
