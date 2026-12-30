import { useQueries, type UseQueryResult } from '@tanstack/react-query';
import { useMemo } from 'react';
import type { GarmentAsset } from '../api/mannequin-assets';
import { garmentAssetQueryOptions } from '../api/mannequin-queries';
import { dressMannequin } from '../lib/dress-mannequin';
import type { FittedGarment, GarmentSizeSpec } from './types';
import type { MannequinBody } from './use-mannequin-body';

export interface OutfitItem {
  garmentId: string;
  colorHex: string;
  sizeSpec: GarmentSizeSpec;
  drape: number;
}

export interface DressedGarment {
  asset: GarmentAsset;
  fitted: FittedGarment;
  colorHex: string;
}

export interface DressedMannequin extends MannequinBody {
  bodyPositions: Float32Array;
  garments: DressedGarment[];
}

const combineGarmentQueries = (results: UseQueryResult<GarmentAsset>[]) => ({
  assets: results.map(({ data }) => data),
  isPending: results.some(({ isPending }) => isPending),
  isError: results.some(({ isError }) => isError),
  retryFailed: () =>
    results.filter(({ isError }) => isError).forEach(({ refetch }) => void refetch()),
});

/**
 * 마네킹에 옷을 입힌다. outfit 은 안쪽 옷부터 바깥 옷 순서다.
 * 아직 받지 못한 옷은 빼고 먼저 보여 준다.
 */
export function useDressedMannequin(body: MannequinBody | null, outfit: OutfitItem[]) {
  const { assets, isPending, isError, retryFailed } = useQueries({
    queries: outfit.map(({ garmentId }) => garmentAssetQueryOptions(garmentId)),
    combine: combineGarmentQueries,
  });

  const mannequin = useMemo<DressedMannequin | null>(() => {
    if (!body) return null;
    const wearableItems = outfit.flatMap((item, index) => {
      const asset = assets[index];
      return asset ? [{ item, asset }] : [];
    });
    const { bodyPositions, fittedGarments } = dressMannequin(
      body.bodyModel,
      body.bodyShape,
      wearableItems.map(({ item, asset }) => ({
        garment: asset.model,
        sizeSpec: item.sizeSpec,
        drape: item.drape,
      })),
    );
    return {
      ...body,
      bodyPositions,
      garments: fittedGarments.map((fitted, index) => ({
        fitted,
        asset: wearableItems[index].asset,
        colorHex: wearableItems[index].item.colorHex,
      })),
    };
  }, [assets, body, outfit]);

  return { mannequin, isLoadingOutfit: isPending, isError, retry: retryFailed };
}
