import { useId } from 'react';

interface SegmentedControlOption<TValue extends string> {
  value: TValue;
  label: string;
}

interface SegmentedControlProps<TValue extends string> {
  legend: string;
  options: ReadonlyArray<SegmentedControlOption<TValue>>;
  selectedValue: TValue;
  onSelect: (value: TValue) => void;
  isLegendHidden?: boolean;
}

export function SegmentedControl<TValue extends string>({
  legend,
  options,
  selectedValue,
  onSelect,
  isLegendHidden = false,
}: SegmentedControlProps<TValue>) {
  const groupName = useId();
  return (
    <fieldset>
      <legend className={isLegendHidden ? 'sr-only' : 'mb-2 font-semibold'}>{legend}</legend>
      <div className="flex rounded-sm border-[1.5px] border-ink bg-surface">
        {options.map(({ value, label }) => (
          <label
            key={value}
            className="relative flex-1 not-first:border-l-[1.5px] not-first:border-ink"
          >
            <input
              type="radio"
              className="peer absolute inset-0 size-full cursor-pointer opacity-0"
              name={groupName}
              value={value}
              checked={value === selectedValue}
              onChange={() => onSelect(value)}
            />
            <span className="flex min-h-11 items-center justify-center px-4 whitespace-nowrap outline-offset-3 outline-ink peer-checked:bg-ink peer-checked:font-semibold peer-checked:text-surface peer-focus-visible:ring-3 peer-focus-visible:ring-tape peer-focus-visible:outline-3">
              {label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
