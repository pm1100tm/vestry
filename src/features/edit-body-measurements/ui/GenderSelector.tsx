import { useBodyProfileStore, type BodyGender } from '@/entities/body-profile';
import { SegmentedControl } from '@/shared/ui';

const GENDER_OPTIONS: ReadonlyArray<{ value: BodyGender; label: string }> = [
  { value: 'female', label: '여성' },
  { value: 'male', label: '남성' },
];

export function GenderSelector() {
  const gender = useBodyProfileStore((state) => state.gender);
  const selectGender = useBodyProfileStore((state) => state.selectGender);
  return (
    <SegmentedControl
      legend="성별"
      isLegendHidden
      options={GENDER_OPTIONS}
      selectedValue={gender}
      onSelect={selectGender}
    />
  );
}
