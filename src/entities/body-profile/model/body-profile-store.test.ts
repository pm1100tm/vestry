import { beforeEach, describe, expect, it } from 'vitest';
import { useBodyProfileStore } from './body-profile-store';

describe('useBodyProfileStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useBodyProfileStore.setState(useBodyProfileStore.getInitialState(), true);
  });

  it('성별마다 입력한 치수를 따로 기억한다', () => {
    const { changeMeasurement, selectGender } = useBodyProfileStore.getState();
    changeMeasurement('heightCm', 171);
    selectGender('male');
    changeMeasurement('heightCm', 183);
    selectGender('female');

    const { measurementsByGender } = useBodyProfileStore.getState();
    expect(measurementsByGender.female.heightCm).toBe(171);
    expect(measurementsByGender.male.heightCm).toBe(183);
  });

  it('둘레를 지워도 키와 몸무게는 남는다', () => {
    const { changeMeasurement, clearGirths } = useBodyProfileStore.getState();
    changeMeasurement('weightKg', 61);
    changeMeasurement('waistCm', 74);
    clearGirths();

    expect(useBodyProfileStore.getState().measurementsByGender.female).toMatchObject({
      weightKg: 61,
      waistCm: null,
    });
  });

  it('저장해 둔 치수를 불러오면 성별까지 바꾸고, 다른 성별의 입력은 남긴다', () => {
    const { applyMeasurements, changeMeasurement } = useBodyProfileStore.getState();
    changeMeasurement('heightCm', 171);
    const savedMeasurements = {
      heightCm: 181,
      weightKg: 77,
      chestCm: 100,
      waistCm: null,
      hipsCm: null,
    };
    applyMeasurements('male', savedMeasurements);

    const { gender, measurementsByGender } = useBodyProfileStore.getState();
    expect(gender).toBe('male');
    expect(measurementsByGender.male).toEqual(savedMeasurements);
    expect(measurementsByGender.female.heightCm).toBe(171);
  });
});
