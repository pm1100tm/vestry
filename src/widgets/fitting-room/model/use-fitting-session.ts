import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useBodyProfileStore, useCurrentMeasurements } from '@/entities/body-profile';
import { useDressedMannequin, useMannequinBody, type OutfitItem } from '@/entities/mannequin';
import {
  evaluateSizeFit,
  productListQueryOptions,
  recommendSize,
  type Product,
  type ProductColor,
  type ProductSize,
} from '@/entities/product';
import {
  groupCompanionCandidates,
  sortFromInnerToOuter,
  toggleCompanion,
} from '@/features/coordinate-outfit';

interface FittingSessionOptions {
  product: Product;
  selectedColor: ProductColor;
  selectedSize: ProductSize;
}

/** 내 치수, 고른 옷, 함께 입을 옷을 모아 마네킹과 핏 정보를 만든다. */
export function useFittingSession({ product, selectedColor, selectedSize }: FittingSessionOptions) {
  const gender = useBodyProfileStore((state) => state.gender);
  const currentMeasurements = useCurrentMeasurements();
  const measurements = useMemo(
    () => ({ gender, ...currentMeasurements }),
    [gender, currentMeasurements],
  );
  const { body, isError: hasBodyError, retry: retryBody } = useMannequinBody(measurements);
  const girthsCm = body?.bodyShape.girthsCm ?? null;

  const { data: allProducts } = useQuery(productListQueryOptions());
  /** 사용자가 직접 바꾸기 전에는 null 이고, 상품마다 정해 둔 기본 조합을 입힌다. */
  const [chosenCompanions, setChosenCompanions] = useState<Product[] | null>(null);
  const [isDressed, setIsDressed] = useState(true);

  const wornCompanions = useMemo(
    () =>
      chosenCompanions ??
      (allProducts ?? []).filter(({ productId }) => product.pairedProductIds.includes(productId)),
    [allProducts, chosenCompanions, product],
  );
  const companionGroups = useMemo(
    () => groupCompanionCandidates(product, allProducts ?? []),
    [allProducts, product],
  );

  const outfit = useMemo<OutfitItem[]>(() => {
    if (!girthsCm || !isDressed) return [];
    return sortFromInnerToOuter([product, ...wornCompanions]).map((wornProduct) => {
      const isMainProduct = wornProduct.productId === product.productId;
      const companionSizeName = recommendSize(wornProduct, girthsCm).sizeName;
      return {
        garmentId: wornProduct.garment.garmentId,
        drape: wornProduct.garment.drape,
        colorHex: isMainProduct ? selectedColor.hex : wornProduct.colors[0].hex,
        sizeSpec: isMainProduct
          ? selectedSize
          : (wornProduct.sizes.find(({ sizeName }) => sizeName === companionSizeName) ??
            wornProduct.sizes[0]),
      };
    });
  }, [girthsCm, isDressed, product, selectedColor, selectedSize, wornCompanions]);

  const {
    mannequin,
    isLoadingOutfit,
    isError: hasOutfitError,
    retry: retryOutfit,
  } = useDressedMannequin(body, outfit);

  return {
    measurements,
    girthsCm,
    mannequin,
    isLoadingOutfit,
    hasError: hasBodyError || hasOutfitError,
    retry: () => {
      if (hasBodyError) void retryBody();
      retryOutfit();
    },
    partFits: girthsCm ? evaluateSizeFit(product, selectedSize, girthsCm) : null,
    recommendation: girthsCm ? recommendSize(product, girthsCm) : null,
    companionGroups,
    wornCompanions,
    toggleWornCompanion: (toggled: Product) =>
      setChosenCompanions(toggleCompanion(wornCompanions, toggled)),
    isDressed,
    setIsDressed,
  };
}
