import { useId } from 'react';
import { Link } from 'react-router';
import {
  isBodyPresetInUse,
  useBodyPresetStore,
  useBodyProfileStore,
  useCurrentMeasurements,
} from '@/entities/body-profile';
import { ROUTE_PATTERNS } from '@/shared/config';

/** 피팅룸에서 저장한 치수를 골라 바로 입어 본다. */
export function BodyPresetPicker() {
  const selectId = useId();
  const bodyPresets = useBodyPresetStore((state) => state.bodyPresets);
  const gender = useBodyProfileStore((state) => state.gender);
  const measurements = useCurrentMeasurements();
  const applyMeasurements = useBodyProfileStore((state) => state.applyMeasurements);
  const presetInUse = bodyPresets.find((preset) => isBodyPresetInUse(preset, gender, measurements));

  const applyPreset = (presetKey: string) => {
    const preset = bodyPresets.find((candidate) => candidate.presetKey === presetKey);
    if (preset) applyMeasurements(preset.gender, preset.measurements);
  };

  return (
    <div className="grid justify-items-start gap-1.5">
      {bodyPresets.length > 0 && (
        <>
          <label htmlFor={selectId} className="font-semibold">
            저장한 치수
          </label>
          <select
            id={selectId}
            className="min-h-11 w-full rounded-sm border-[1.5px] border-line bg-surface px-2"
            value={presetInUse?.presetKey ?? ''}
            onChange={(event) => applyPreset(event.currentTarget.value)}
          >
            <option value="" disabled>
              골라서 불러오기
            </option>
            {bodyPresets.map(({ presetKey, name }) => (
              <option key={presetKey} value={presetKey}>
                {name}
              </option>
            ))}
          </select>
        </>
      )}
      <Link
        className="inline-block py-1 text-small underline underline-offset-[0.25em]"
        to={ROUTE_PATTERNS.myBodyPresets}
      >
        {bodyPresets.length > 0 ? '저장한 치수 관리하기' : '이 치수를 저장해 두고 다시 쓰기'}
      </Link>
    </div>
  );
}
