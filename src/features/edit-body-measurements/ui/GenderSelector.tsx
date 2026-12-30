import { BODY_GENDER_OPTIONS, useBodyProfileStore } from '@/entities/body-profile';
import { SegmentedControl } from '@/shared/ui';

export function GenderSelector() {
  const gender = useBodyProfileStore((state) => state.gender);
  const selectGender = useBodyProfileStore((state) => state.selectGender);
  return (
    <SegmentedControl
      legend="성별"
      isLegendHidden
      options={BODY_GENDER_OPTIONS}
      selectedValue={gender}
      onSelect={selectGender}
    />
  );
}
