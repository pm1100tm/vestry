import type { BodyGender, BodyMeasurementName } from './body-profile-store';

export const BODY_GENDER_OPTIONS: ReadonlyArray<{ value: BodyGender; label: string }> = [
  { value: 'female', label: '여성' },
  { value: 'male', label: '남성' },
];

export const BODY_MEASUREMENT_LABELS: Record<BodyMeasurementName, { label: string; unit: string }> =
  {
    heightCm: { label: '키', unit: 'cm' },
    weightKg: { label: '몸무게', unit: 'kg' },
    chestCm: { label: '가슴둘레', unit: 'cm' },
    waistCm: { label: '허리둘레', unit: 'cm' },
    hipsCm: { label: '엉덩이둘레', unit: 'cm' },
  };
