import {
  BODY_MEASUREMENT_LIMITS,
  useBodyProfileStore,
  useCurrentMeasurements,
} from '@/entities/body-profile';
import { NumberField, RangeSlider } from '@/shared/ui';

interface MeasurementSliderProps {
  measurementName: 'heightCm' | 'weightKg';
}

const MEASUREMENT_LABELS = {
  heightCm: { label: '키', unit: 'cm' },
  weightKg: { label: '몸무게', unit: 'kg' },
};

/** 숫자로 입력하거나 줄자를 밀어서 맞춘다. */
export function MeasurementSlider({ measurementName }: MeasurementSliderProps) {
  const value = useCurrentMeasurements()[measurementName];
  const changeMeasurement = useBodyProfileStore((state) => state.changeMeasurement);
  const { label, unit } = MEASUREMENT_LABELS[measurementName];
  const { minimum, maximum } = BODY_MEASUREMENT_LIMITS[measurementName];

  return (
    <div className="grid grid-cols-[1fr_6.5rem] items-center gap-x-4 gap-y-2">
      <span className="font-semibold" aria-hidden="true">
        {label}
      </span>
      <NumberField
        label={label}
        isLabelHidden
        unit={unit}
        value={value}
        minimum={minimum}
        maximum={maximum}
        onValueChange={(nextValue) => {
          if (nextValue !== null) changeMeasurement(measurementName, nextValue);
        }}
      />
      <RangeSlider
        className="col-span-full"
        label={`${label} 조절`}
        unit={unit}
        value={value}
        minimum={minimum}
        maximum={maximum}
        onValueChange={(nextValue) => changeMeasurement(measurementName, nextValue)}
      />
    </div>
  );
}
