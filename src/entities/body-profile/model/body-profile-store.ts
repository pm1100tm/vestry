import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type BodyGender = 'female' | 'male';

export interface BodyMeasurements {
  heightCm: number;
  weightKg: number;
  /** 직접 재지 않은 둘레는 null. 키와 몸무게로 추정한다. */
  chestCm: number | null;
  waistCm: number | null;
  hipsCm: number | null;
}

export type BodyMeasurementName = keyof BodyMeasurements;

/** 3D 체형이 자연스럽게 나오는 입력 범위 */
export const BODY_MEASUREMENT_LIMITS: Record<
  BodyMeasurementName,
  { minimum: number; maximum: number }
> = {
  heightCm: { minimum: 145, maximum: 200 },
  weightKg: { minimum: 38, maximum: 130 },
  chestCm: { minimum: 70, maximum: 140 },
  waistCm: { minimum: 55, maximum: 135 },
  hipsCm: { minimum: 78, maximum: 140 },
};

interface BodyProfileState {
  gender: BodyGender;
  /** 성별을 바꿨다가 돌아와도 입력이 남도록 따로 보관한다. */
  measurementsByGender: Record<BodyGender, BodyMeasurements>;
  selectGender: (gender: BodyGender) => void;
  changeMeasurement: <TName extends BodyMeasurementName>(
    name: TName,
    value: BodyMeasurements[TName],
  ) => void;
  clearGirths: () => void;
  /** 저장해 둔 치수를 지금 치수로 쓴다. */
  applyMeasurements: (gender: BodyGender, measurements: BodyMeasurements) => void;
}

const UNMEASURED_GIRTHS = { chestCm: null, waistCm: null, hipsCm: null };

export const useBodyProfileStore = create<BodyProfileState>()(
  persist(
    (set) => {
      const updateCurrentMeasurements = (changes: Partial<BodyMeasurements>) =>
        set(({ gender, measurementsByGender }) => ({
          measurementsByGender: {
            ...measurementsByGender,
            [gender]: { ...measurementsByGender[gender], ...changes },
          },
        }));
      return {
        gender: 'female',
        measurementsByGender: {
          female: { heightCm: 162, weightKg: 55, ...UNMEASURED_GIRTHS },
          male: { heightCm: 175, weightKg: 70, ...UNMEASURED_GIRTHS },
        },
        selectGender: (gender) => set({ gender }),
        changeMeasurement: (name, value) => updateCurrentMeasurements({ [name]: value }),
        clearGirths: () => updateCurrentMeasurements(UNMEASURED_GIRTHS),
        applyMeasurements: (gender, measurements) =>
          set(({ measurementsByGender }) => ({
            gender,
            measurementsByGender: { ...measurementsByGender, [gender]: measurements },
          })),
      };
    },
    { name: 'gabong-body-profile', version: 1 },
  ),
);

export const useCurrentMeasurements = () =>
  useBodyProfileStore((state) => state.measurementsByGender[state.gender]);
