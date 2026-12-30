import { useQuery } from '@tanstack/react-query';
import { useDeferredValue, useMemo } from 'react';
import { bodyModelQueryOptions } from '../api/mannequin-queries';
import { solveBodyShape } from '../lib/solve-body-shape';
import type { BodyModel, BodyShape, MannequinMeasurements } from './types';

export interface MannequinBody {
  bodyModel: BodyModel;
  bodyShape: BodyShape;
}

/** 입력 치수에 맞는 마네킹 몸을 만든다. 바디 파일을 받기 전에는 body 가 null 이다. */
export function useMannequinBody(measurements: MannequinMeasurements) {
  const { data: bodyModel, isError, refetch } = useQuery(bodyModelQueryOptions());
  // 슬라이더를 끄는 동안 입력이 먼저 반응하고 3D 계산이 뒤따르게 한다.
  const deferredMeasurements = useDeferredValue(measurements);
  const body = useMemo<MannequinBody | null>(
    () =>
      bodyModel ? { bodyModel, bodyShape: solveBodyShape(bodyModel, deferredMeasurements) } : null,
    [bodyModel, deferredMeasurements],
  );
  return { body, isError, retry: refetch };
}
