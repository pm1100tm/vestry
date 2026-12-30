import { queryOptions } from '@tanstack/react-query';
import { fetchBodyModel, fetchGarmentAsset } from './mannequin-assets';

/** 3D 파일은 배포 전까지 바뀌지 않으므로 한 번 받으면 다시 요청하지 않는다. */
const IMMUTABLE_ASSET = { staleTime: Infinity, gcTime: Infinity } as const;

export const bodyModelQueryOptions = () =>
  queryOptions({
    queryKey: ['mannequin', 'body-model'],
    queryFn: fetchBodyModel,
    ...IMMUTABLE_ASSET,
  });

export const garmentAssetQueryOptions = (garmentId: string) =>
  queryOptions({
    queryKey: ['mannequin', 'garment', garmentId],
    queryFn: () => fetchGarmentAsset(garmentId),
    ...IMMUTABLE_ASSET,
  });
