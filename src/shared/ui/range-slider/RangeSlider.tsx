import clsx from 'clsx';
import type { CSSProperties } from 'react';

interface RangeSliderProps {
  label: string;
  value: number;
  minimum: number;
  maximum: number;
  unit: string;
  step?: number;
  className?: string;
  onValueChange: (value: number) => void;
}

/** 줄자 눈금 위에서 움직이는 가로 슬라이더 */
export function RangeSlider({
  label,
  value,
  minimum,
  maximum,
  unit,
  step = 1,
  className,
  onValueChange,
}: RangeSliderProps) {
  return (
    <input
      type="range"
      className={clsx(
        'tape-range h-9 w-full cursor-pointer appearance-none bg-transparent',
        className,
      )}
      aria-label={label}
      aria-valuetext={`${value}${unit}`}
      min={minimum}
      max={maximum}
      step={step}
      value={value}
      style={{ '--tick-count': maximum - minimum } as CSSProperties}
      onChange={(event) => onValueChange(event.currentTarget.valueAsNumber)}
    />
  );
}
