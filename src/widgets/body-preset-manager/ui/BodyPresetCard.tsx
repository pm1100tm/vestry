import {
  BODY_GENDER_OPTIONS,
  BODY_MEASUREMENT_LABELS,
  getPresetTimestampId,
  type BodyMeasurementName,
  type BodyPreset,
} from '@/entities/body-profile';
import { ApplyBodyPresetButton } from '@/features/apply-body-preset';
import { formatCalendarDate } from '@/shared/lib/calendar-date';
import { getTimestampIdDate } from '@/shared/lib/timestamp-id';
import { Button } from '@/shared/ui';

const MEASUREMENT_NAMES = Object.keys(BODY_MEASUREMENT_LABELS) as BodyMeasurementName[];

interface BodyPresetCardProps {
  preset: BodyPreset;
  onEdit: () => void;
  onDelete: () => void;
}

export function BodyPresetCard({ preset, onEdit, onDelete }: BodyPresetCardProps) {
  const { presetKey, name, gender, measurements } = preset;
  const genderLabel = BODY_GENDER_OPTIONS.find(({ value }) => value === gender)?.label;
  const savedOn = getTimestampIdDate(getPresetTimestampId(presetKey));

  return (
    <article className="grid gap-4 border-[1.5px] border-line p-5">
      <div>
        <h3 className="text-lead font-semibold">{name}</h3>
        <p className="text-small text-ink-muted">
          {genderLabel}, <time dateTime={savedOn}>{formatCalendarDate(savedOn)}</time> 등록
        </p>
      </div>
      <dl className="flex flex-wrap gap-x-6 gap-y-2 tabular-nums">
        {MEASUREMENT_NAMES.map((measurementName) => {
          const { label, unit } = BODY_MEASUREMENT_LABELS[measurementName];
          const value = measurements[measurementName];
          return (
            <div key={measurementName}>
              <dt className="text-small text-ink-muted">{label}</dt>
              <dd className={value === null ? 'text-ink-muted' : 'font-semibold'}>
                {value === null ? '추정' : `${value}${unit}`}
              </dd>
            </div>
          );
        })}
      </dl>
      <div className="flex flex-wrap items-center gap-1">
        <span className="mr-auto">
          <ApplyBodyPresetButton preset={preset} />
        </span>
        <Button variant="quiet" aria-label={`${name} 수정`} onClick={onEdit}>
          수정
        </Button>
        <Button variant="quiet" aria-label={`${name} 삭제`} onClick={onDelete}>
          삭제
        </Button>
      </div>
    </article>
  );
}
