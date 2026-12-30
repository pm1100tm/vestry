import { CURRENT_USER_ID } from '@/shared/config';
import {
  BODY_MEASUREMENT_LIMITS,
  type BodyGender,
  type BodyMeasurementName,
  type BodyMeasurements,
} from './body-profile-store';

export interface BodyPresetDraft {
  name: string;
  gender: BodyGender;
  measurements: BodyMeasurements;
}

/** 이름을 붙여 저장해 둔 신체 정보 */
export interface BodyPreset extends BodyPresetDraft {
  /** localStorage 의 키. 예: user00000001_20261230150405006 */
  presetKey: string;
}

const PRESET_KEY_PREFIX = `${CURRENT_USER_ID}_`;
const PRESET_KEY_PATTERN = new RegExp(`^${PRESET_KEY_PREFIX}\\d{17}$`);
const MEASUREMENT_NAMES = Object.keys(BODY_MEASUREMENT_LIMITS) as BodyMeasurementName[];

export const createPresetKey = (timestampId: string) => `${PRESET_KEY_PREFIX}${timestampId}`;

export const getPresetTimestampId = (presetKey: string) =>
  presetKey.slice(PRESET_KEY_PREFIX.length);

function isValidMeasurement(name: BodyMeasurementName, value: unknown): boolean {
  if (value === null) return name !== 'heightCm' && name !== 'weightKg';
  const { minimum, maximum } = BODY_MEASUREMENT_LIMITS[name];
  return typeof value === 'number' && value >= minimum && value <= maximum;
}

/** 사용자가 고칠 수 있는 저장소라서, 3D 체형을 만들 수 없는 값은 버린다. */
function parseBodyPreset(presetKey: string): BodyPreset | null {
  try {
    const { name, gender, measurements } = JSON.parse(
      localStorage.getItem(presetKey) ?? '',
    ) as BodyPresetDraft;
    const isValid =
      typeof name === 'string' &&
      (gender === 'female' || gender === 'male') &&
      MEASUREMENT_NAMES.every((measurementName) =>
        isValidMeasurement(measurementName, measurements[measurementName]),
      );
    return isValid ? { presetKey, name, gender, measurements } : null;
  } catch {
    return null;
  }
}

/** 최근에 만든 것부터 돌려준다. */
export function readBodyPresets(): BodyPreset[] {
  try {
    return Object.keys(localStorage)
      .filter((storageKey) => PRESET_KEY_PATTERN.test(storageKey))
      .sort()
      .reverse()
      .flatMap((presetKey) => parseBodyPreset(presetKey) ?? []);
  } catch {
    // 브라우저가 저장소를 막아 두면 localStorage 를 읽기만 해도 오류가 난다.
    return [];
  }
}

export const isBodyPresetInUse = (
  preset: BodyPresetDraft,
  gender: BodyGender,
  measurements: BodyMeasurements,
) =>
  preset.gender === gender &&
  MEASUREMENT_NAMES.every((name) => preset.measurements[name] === measurements[name]);
