import { useState } from 'react';
import {
  BODY_GENDER_OPTIONS,
  BODY_MEASUREMENT_LABELS,
  BODY_MEASUREMENT_LIMITS,
  type BodyMeasurements,
  type BodyPresetDraft,
} from '@/entities/body-profile';
import { Button, NumberField, SegmentedControl, TextField } from '@/shared/ui';

interface BodyPresetFormProps {
  initialDraft: BodyPresetDraft;
  onSave: (draft: BodyPresetDraft) => void;
}

const BASIC_MEASUREMENT_NAMES = ['heightCm', 'weightKg'] as const;
const GIRTH_NAMES = ['chestCm', 'waistCm', 'hipsCm'] as const;

export function BodyPresetForm({ initialDraft, onSave }: BodyPresetFormProps) {
  const [draft, setDraft] = useState(initialDraft);

  const changeDraft = (changes: Partial<BodyPresetDraft>) =>
    setDraft((currentDraft) => ({ ...currentDraft, ...changes }));
  const changeMeasurements = (changes: Partial<BodyMeasurements>) =>
    setDraft((currentDraft) => ({
      ...currentDraft,
      measurements: { ...currentDraft.measurements, ...changes },
    }));

  return (
    <form
      className="grid gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        onSave({ ...draft, name: draft.name.trim() });
      }}
    >
      <TextField
        label="이름"
        placeholder="예: 겨울 체형"
        value={draft.name}
        onValueChange={(name) => changeDraft({ name })}
        required
        pattern=".*\S.*"
        title="빈칸이 아닌 글자를 넣어 주세요"
        maxLength={20}
        autoComplete="off"
      />
      <SegmentedControl
        legend="성별"
        options={BODY_GENDER_OPTIONS}
        selectedValue={draft.gender}
        onSelect={(gender) => changeDraft({ gender })}
      />
      <div className="grid grid-cols-2 items-start gap-2.5">
        {BASIC_MEASUREMENT_NAMES.map((name) => (
          <NumberField
            key={name}
            {...BODY_MEASUREMENT_LABELS[name]}
            {...BODY_MEASUREMENT_LIMITS[name]}
            value={draft.measurements[name]}
            onValueChange={(value) => {
              if (value !== null) changeMeasurements({ [name]: value });
            }}
          />
        ))}
      </div>
      <fieldset>
        <legend className="font-semibold">둘레 치수</legend>
        <p className="mt-1 mb-3 text-small text-ink-muted">
          비워 두면 키와 몸무게로 추정합니다. 줄자로 잰 값을 넣으면 더 정확해집니다.
        </p>
        <div className="grid grid-cols-3 items-start gap-2.5">
          {GIRTH_NAMES.map((name) => (
            <NumberField
              key={name}
              {...BODY_MEASUREMENT_LABELS[name]}
              {...BODY_MEASUREMENT_LIMITS[name]}
              isOptional
              placeholder="추정"
              value={draft.measurements[name]}
              onValueChange={(value) => changeMeasurements({ [name]: value })}
            />
          ))}
        </div>
      </fieldset>
      <Button type="submit" size="large" isFullWidth>
        저장
      </Button>
    </form>
  );
}
