import {
  isBodyPresetInUse,
  useBodyProfileStore,
  useCurrentMeasurements,
  type BodyPreset,
} from '@/entities/body-profile';
import { Button } from '@/shared/ui';

/** 저장한 치수를 사이트 전체에서 쓰는 지금 치수로 바꾼다. */
export function ApplyBodyPresetButton({ preset }: { preset: BodyPreset }) {
  const gender = useBodyProfileStore((state) => state.gender);
  const measurements = useCurrentMeasurements();
  const applyMeasurements = useBodyProfileStore((state) => state.applyMeasurements);
  const isInUse = isBodyPresetInUse(preset, gender, measurements);

  return (
    <Button
      variant={isInUse ? 'primary' : 'secondary'}
      aria-pressed={isInUse}
      onClick={() => applyMeasurements(preset.gender, preset.measurements)}
    >
      {isInUse ? '지금 쓰는 치수' : '이 치수 쓰기'}
    </Button>
  );
}
