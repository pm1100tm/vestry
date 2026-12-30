import { decodeBinaryContainer } from '@/shared/lib/binary-container';
import type { GarmentModel } from '../model/types';

interface GarmentFileMetadata {
  garmentId: string;
  clothVertexCount: number;
  hasColorTexture: boolean;
  hasNormalTexture: boolean;
  isTintable: boolean;
  axisScales: GarmentModel['axisScales'];
}

export function createGarmentModel(buffer: ArrayBuffer, assetBaseUrl: string): GarmentModel {
  const { metadata, getArray } = decodeBinaryContainer<GarmentFileMetadata>(buffer);
  return {
    garmentId: metadata.garmentId,
    clothVertexCount: metadata.clothVertexCount,
    isTintable: metadata.isTintable,
    colorTextureUrl: metadata.hasColorTexture ? `${assetBaseUrl}.color.webp` : null,
    normalTextureUrl: metadata.hasNormalTexture ? `${assetBaseUrl}.normal.webp` : null,
    axisScales: metadata.axisScales,
    anchorVertices: getArray<Uint16Array>('anchorVertices'),
    anchorWeights: getArray<Float32Array>('anchorWeights'),
    offsets: getArray<Float32Array>('offsets'),
    clothTriangles: getArray<Uint32Array>('clothTriangles'),
    renderVertexToCloth: getArray<Uint32Array>('renderVertexToCloth'),
    uvs: getArray<Float32Array>('uvs'),
    renderTriangles: getArray<Uint32Array>('renderTriangles'),
    coveredBodyVertices: getArray<Uint16Array>('coveredBodyVertices'),
  };
}
