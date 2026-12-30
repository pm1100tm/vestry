import type { CSSProperties } from 'react';
import {
  BODY_MEASUREMENT_LIMITS,
  useBodyProfileStore,
  useCurrentMeasurements,
} from '@/entities/body-profile';

interface HeightTapeSliderProps {
  /** 옆에 선 마네킹과 같은 축척으로 그리기 위한 무대 치수 */
  stageHeightCm: number;
  floorMarginCm: number;
}

const TAPE_LENGTH_CM = 200;
const NUMBERED_MARKS = Array.from(
  { length: TAPE_LENGTH_CM / 10 - 1 },
  (_, index) => (index + 1) * 10,
);

/** 마네킹 옆에 세운 실제 축척의 줄자. 손잡이가 마네킹 정수리 높이를 가리킨다. */
export function HeightTapeSlider({ stageHeightCm, floorMarginCm }: HeightTapeSliderProps) {
  const { heightCm } = useCurrentMeasurements();
  const changeMeasurement = useBodyProfileStore((state) => state.changeMeasurement);
  const { minimum, maximum } = BODY_MEASUREMENT_LIMITS.heightCm;

  return (
    <div
      className="absolute inset-y-0 w-11 [--centimeter:calc(100%/var(--stage-height-cm))] [--thumb-length:2.75rem] md:w-13"
      style={
        {
          '--stage-height-cm': stageHeightCm,
          '--floor-margin-cm': floorMarginCm,
          '--tape-length-cm': TAPE_LENGTH_CM,
          '--minimum-cm': minimum,
          '--maximum-cm': maximum,
          '--height-cm': heightCm,
        } as CSSProperties
      }
    >
      <div
        className="absolute bottom-[calc(var(--centimeter)*var(--floor-margin-cm))] h-[calc(var(--centimeter)*var(--tape-length-cm))] w-full shadow-[0_6px_18px_-8px] shadow-ink/45 tape-strip"
        aria-hidden="true"
      >
        {NUMBERED_MARKS.map((markCm) => (
          <span
            key={markCm}
            className="absolute right-1 bottom-[calc(100%/var(--tape-length-cm)*var(--mark-cm))] -translate-y-[3px] text-xs leading-none font-semibold tabular-nums"
            style={{ '--mark-cm': markCm } as CSSProperties}
          >
            {markCm}
          </span>
        ))}
      </div>
      <output
        className="pointer-events-none absolute bottom-[calc(var(--centimeter)*(var(--floor-margin-cm)+var(--height-cm)))] left-full translate-y-1/2 bg-ink py-1 pr-2.5 pl-3.5 text-lead leading-[1.4] font-semibold whitespace-nowrap text-surface tabular-nums [clip-path:polygon(0_50%,0.5rem_0,100%_0,100%_100%,0.5rem_100%)]"
        aria-hidden="true"
      >
        {heightCm}
        <small className="ml-0.5 text-[0.75em] font-normal">cm</small>
      </output>
      <input
        type="range"
        className="absolute bottom-[calc(var(--centimeter)*(var(--floor-margin-cm)+var(--minimum-cm))-var(--thumb-length)/2)] left-0 tape-strip-range h-[calc(var(--centimeter)*(var(--maximum-cm)-var(--minimum-cm))+var(--thumb-length))] w-full cursor-ns-resize touch-none appearance-none bg-transparent [direction:rtl] [writing-mode:vertical-lr]"
        aria-label="키"
        aria-valuetext={`${heightCm}cm`}
        min={minimum}
        max={maximum}
        value={heightCm}
        onChange={(event) => changeMeasurement('heightCm', event.currentTarget.valueAsNumber)}
      />
    </div>
  );
}
