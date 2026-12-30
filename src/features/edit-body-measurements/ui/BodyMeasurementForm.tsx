import {
  BODY_MEASUREMENT_LIMITS,
  useBodyProfileStore,
  useCurrentMeasurements,
} from '@/entities/body-profile';
import { Button, NumberField } from '@/shared/ui';
import { GenderSelector } from './GenderSelector';
import { MeasurementSlider } from './MeasurementSlider';

interface BodyMeasurementFormProps {
  /** 키와 몸무게로 추정한 둘레. 비워 둔 칸에 보여 준다. */
  estimatedGirthsCm: { chest: number; waist: number; hips: number } | null;
}

const GIRTH_FIELDS = [
  { name: 'chestCm', girth: 'chest', label: '가슴둘레' },
  { name: 'waistCm', girth: 'waist', label: '허리둘레' },
  { name: 'hipsCm', girth: 'hips', label: '엉덩이둘레' },
] as const;

export function BodyMeasurementForm({ estimatedGirthsCm }: BodyMeasurementFormProps) {
  const measurements = useCurrentMeasurements();
  const changeMeasurement = useBodyProfileStore((state) => state.changeMeasurement);
  const clearGirths = useBodyProfileStore((state) => state.clearGirths);
  const hasEnteredGirth = GIRTH_FIELDS.some(({ name }) => measurements[name] !== null);

  return (
    <form className="grid gap-6" onSubmit={(event) => event.preventDefault()}>
      <GenderSelector />
      <MeasurementSlider measurementName="heightCm" />
      <MeasurementSlider measurementName="weightKg" />
      <fieldset>
        <legend className="font-semibold">둘레 치수</legend>
        <p className="mt-1 mb-3 text-small text-ink-muted">
          비워 두면 키와 몸무게로 추정합니다. 줄자로 잰 값을 넣으면 더 정확해집니다.
        </p>
        <div className="grid grid-cols-3 items-start gap-2.5">
          {GIRTH_FIELDS.map(({ name, girth, label }) => (
            <NumberField
              key={name}
              label={label}
              unit="cm"
              isOptional
              value={measurements[name]}
              placeholder={estimatedGirthsCm ? `약 ${Math.round(estimatedGirthsCm[girth])}` : ''}
              {...BODY_MEASUREMENT_LIMITS[name]}
              onValueChange={(nextValue) => changeMeasurement(name, nextValue)}
            />
          ))}
        </div>
        {hasEnteredGirth && (
          <Button variant="quiet" className="mt-2 -ml-3 text-small" onClick={clearGirths}>
            둘레 지우고 추정값 쓰기
          </Button>
        )}
      </fieldset>
    </form>
  );
}
