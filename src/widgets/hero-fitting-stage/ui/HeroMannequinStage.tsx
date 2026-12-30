import { useMemo, useState } from 'react';
import { useBodyProfileStore, useCurrentMeasurements } from '@/entities/body-profile';
import {
  MannequinStage,
  STAGE_FLOOR_MARGIN_CM,
  STAGE_VISIBLE_HEIGHT_CM,
  useDressedMannequin,
  useMannequinBody,
} from '@/entities/mannequin';
import { recommendSize, type Product } from '@/entities/product';
import { HeightTapeSlider } from '@/features/edit-body-measurements';
import { prefersReducedMotion } from '@/shared/lib/react-hooks';

interface HeroMannequinStageProps {
  looks: Array<{ productId: string; colorId: string }>;
  wornProducts: Product[];
}

export default function HeroMannequinStage({ looks, wornProducts }: HeroMannequinStageProps) {
  const [isAutoRotating, setIsAutoRotating] = useState(() => !prefersReducedMotion());
  const gender = useBodyProfileStore((state) => state.gender);
  const currentMeasurements = useCurrentMeasurements();
  const measurements = useMemo(
    () => ({ gender, ...currentMeasurements }),
    [gender, currentMeasurements],
  );
  const { body } = useMannequinBody(measurements);
  const girthsCm = body?.bodyShape.girthsCm;

  const outfit = useMemo(() => {
    if (!girthsCm) return [];
    return wornProducts.map((product) => {
      const look = looks.find(({ productId }) => productId === product.productId);
      const { sizeName } = recommendSize(product, girthsCm);
      return {
        garmentId: product.garment.garmentId,
        drape: product.garment.drape,
        colorHex: (
          product.colors.find(({ colorId }) => colorId === look?.colorId) ?? product.colors[0]
        ).hex,
        sizeSpec: product.sizes.find((size) => size.sizeName === sizeName) ?? product.sizes[0],
      };
    });
  }, [girthsCm, looks, wornProducts]);
  const { mannequin } = useDressedMannequin(body, outfit);

  return (
    <>
      <MannequinStage
        mannequin={mannequin}
        isAutoRotating={isAutoRotating}
        onDragStart={() => setIsAutoRotating(false)}
        label={`키 ${measurements.heightCm}cm, 몸무게 ${measurements.weightKg}kg 체형의 회색 마네킹`}
      />
      <div className="absolute inset-y-0 left-[calc(50%+4rem)] md:left-[calc(50%+min(17vh,9.5rem))]">
        <HeightTapeSlider
          stageHeightCm={STAGE_VISIBLE_HEIGHT_CM}
          floorMarginCm={STAGE_FLOOR_MARGIN_CM}
        />
      </div>
      {!mannequin && (
        <p className="absolute inset-0 grid place-content-center text-ink-muted">
          마네킹을 세우는 중
        </p>
      )}
    </>
  );
}
