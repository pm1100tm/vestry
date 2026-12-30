import clsx from 'clsx';
import { useId } from 'react';
import styles from './SegmentedControl.module.css';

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
      <legend className={clsx(styles.legend, isLegendHidden && styles.hidden)}>{legend}</legend>
      <div className={styles.track}>
        {options.map(({ value, label }) => (
          <label key={value} className={styles.segment}>
            <input
              type="radio"
              className={styles.radio}
              name={groupName}
              value={value}
              checked={value === selectedValue}
              onChange={() => onSelect(value)}
            />
            <span className={styles.label}>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
