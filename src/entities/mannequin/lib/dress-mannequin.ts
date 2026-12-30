import type {
  BodyModel,
  BodyShape,
  FittedGarment,
  GarmentModel,
  GarmentSizeSpec,
} from '../model/types';
import { compressCoveredBody, fitGarment, hideCoveredLayers, tuckUnderOuter } from './fit-garment';

export interface OutfitLayer {
  garment: GarmentModel;
  sizeSpec: GarmentSizeSpec;
  drape: number;
}

export interface DressedBody {
  bodyPositions: Float32Array;
  /** 입력한 layers 와 같은 순서 */
  fittedGarments: FittedGarment[];
}

/** 안쪽 옷부터 차례로 입힌다. layers 는 안쪽에서 바깥쪽 순서여야 한다. */
export function dressMannequin(
  bodyModel: BodyModel,
  bodyShape: BodyShape,
  layers: OutfitLayer[],
): DressedBody {
  const fittedGarments: FittedGarment[] = [];
  for (const { garment, sizeSpec, drape } of layers) {
    const outerGarment = fitGarment({
      bodyModel,
      bodyShape,
      garment,
      sizeSpec,
      drape,
      innerGarments: fittedGarments,
    });
    fittedGarments.forEach((innerGarment, index) => {
      fittedGarments[index] = tuckUnderOuter(
        hideCoveredLayers(innerGarment, outerGarment),
        outerGarment,
      );
    });
    fittedGarments.push(outerGarment);
  }
  return {
    bodyPositions:
      layers.length > 0
        ? compressCoveredBody(
            bodyShape,
            layers.map(({ garment }) => garment),
          )
        : bodyShape.posedPositions,
    fittedGarments,
  };
}
