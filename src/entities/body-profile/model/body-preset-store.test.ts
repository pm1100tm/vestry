import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isBodyPresetInUse, readBodyPresets, type BodyPresetDraft } from './body-preset';
import { useBodyPresetStore } from './body-preset-store';

const winterBody: BodyPresetDraft = {
  name: '겨울 체형',
  gender: 'female',
  measurements: { heightCm: 162, weightKg: 57, chestCm: null, waistCm: 72, hipsCm: null },
};
const summerBody: BodyPresetDraft = {
  ...winterBody,
  name: '여름 체형',
  measurements: { ...winterBody.measurements, weightKg: 53 },
};

const getPresets = () => useBodyPresetStore.getState().bodyPresets;

describe('useBodyPresetStore', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 30, 15, 4, 5, 6));
    localStorage.clear();
    useBodyPresetStore.setState({ bodyPresets: [] });
  });
  afterEach(() => vi.useRealTimers());

  it('유저 키와 날짜를 이은 이름으로 하나씩 저장한다', () => {
    useBodyPresetStore.getState().addBodyPreset(winterBody);
    expect(JSON.parse(localStorage.getItem('user00000001_20261230150405006')!)).toEqual(winterBody);
  });

  it('같은 순간에 만들어도 덮어쓰지 않고, 최근에 만든 것부터 보여 준다', () => {
    const { addBodyPreset } = useBodyPresetStore.getState();
    addBodyPreset(winterBody);
    addBodyPreset(summerBody);
    expect(getPresets().map(({ name }) => name)).toEqual(['여름 체형', '겨울 체형']);
    expect(readBodyPresets()).toEqual(getPresets());
  });

  it('고친 내용은 같은 키에 저장한다', () => {
    const { addBodyPreset, changeBodyPreset } = useBodyPresetStore.getState();
    addBodyPreset(winterBody);
    const [{ presetKey }] = getPresets();
    changeBodyPreset(presetKey, summerBody);
    expect(getPresets()).toEqual([{ presetKey, ...summerBody }]);
    expect(readBodyPresets()).toEqual(getPresets());
  });

  it('고른 것만 지운다', () => {
    const { addBodyPreset, removeBodyPreset } = useBodyPresetStore.getState();
    addBodyPreset(winterBody);
    addBodyPreset(summerBody);
    removeBodyPreset(getPresets()[0].presetKey);
    expect(getPresets().map(({ name }) => name)).toEqual(['겨울 체형']);
    expect(readBodyPresets()).toEqual(getPresets());
  });
});

describe('readBodyPresets', () => {
  beforeEach(() => localStorage.clear());

  it('다른 유저의 값, 다른 용도의 값, 망가진 값은 건너뛴다', () => {
    const storedText = JSON.stringify(winterBody);
    localStorage.setItem('user00000001_20261230150405006', storedText);
    localStorage.setItem('user00000002_20261230150405006', storedText);
    localStorage.setItem('user00000001_addresses', storedText);
    localStorage.setItem('user00000001_20261230150405007', '{');
    localStorage.setItem('user00000001_20261230150405008', 'null');
    localStorage.setItem(
      'user00000001_20261230150405009',
      JSON.stringify({ ...winterBody, measurements: { heightCm: 999 } }),
    );
    expect(readBodyPresets().map(({ presetKey }) => presetKey)).toEqual([
      'user00000001_20261230150405006',
    ]);
  });
});

describe('isBodyPresetInUse', () => {
  it('성별과 모든 치수가 같을 때만 쓰는 중으로 본다', () => {
    const { gender, measurements } = winterBody;
    expect(isBodyPresetInUse(winterBody, gender, { ...measurements })).toBe(true);
    expect(isBodyPresetInUse(winterBody, 'male', measurements)).toBe(false);
    expect(isBodyPresetInUse(winterBody, gender, { ...measurements, waistCm: null })).toBe(false);
  });
});
