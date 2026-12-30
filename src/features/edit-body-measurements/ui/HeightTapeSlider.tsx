import type { CSSProperties } from 'react';
import {
  BODY_MEASUREMENT_LIMITS,
  useBodyProfileStore,
  useCurrentMeasurements,
} from '@/entities/body-profile';
import styles from './HeightTapeSlider.module.css';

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
      className={styles.tape}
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
      <div className={styles.strip} aria-hidden="true">
        {NUMBERED_MARKS.map((markCm) => (
          <span
            key={markCm}
            className={styles.number}
            style={{ '--mark-cm': markCm } as CSSProperties}
          >
            {markCm}
          </span>
        ))}
      </div>
      <output className={styles.reading} aria-hidden="true">
        {heightCm}
        <small className={styles.unit}>cm</small>
      </output>
      <input
        type="range"
        className={styles.slider}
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
