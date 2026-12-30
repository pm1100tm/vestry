import { BufferAttribute, BufferGeometry } from 'three';
import type { BodyModel, FittedGarment } from '../model/types';

export function createBodyGeometry(
  bodyModel: BodyModel,
  bodyPositions: Float32Array,
): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(bodyPositions, 3));
  geometry.setIndex(new BufferAttribute(bodyModel.triangles, 1));
  geometry.computeVertexNormals();
  return geometry;
}

export function createGarmentGeometry(fittedGarment: FittedGarment): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(fittedGarment.renderPositions, 3));
  geometry.setAttribute('normal', new BufferAttribute(fittedGarment.renderNormals, 3));
  geometry.setAttribute('uv', new BufferAttribute(fittedGarment.garment.uvs, 2));
  geometry.setIndex(new BufferAttribute(fittedGarment.renderTriangles, 1));
  return geometry;
}
