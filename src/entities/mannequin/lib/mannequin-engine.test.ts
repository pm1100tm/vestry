/// <reference types="node" />
// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { MannequinMeasurements } from '../model/types';
import { createBodyModel } from './create-body-model';
import { createGarmentModel } from './create-garment-model';
import { dressMannequin } from './dress-mannequin';
import { solveBodyShape } from './solve-body-shape';

const readAsset = (fileName: string) => {
  const file = readFileSync(`public/avatar/${fileName}`);
  return file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer;
};
const loadGarment = (garmentId: string) =>
  createGarmentModel(readAsset(`garments/${garmentId}.bin`), garmentId);

const bodyModel = createBodyModel(readAsset('body.bin'));

const averageWoman: MannequinMeasurements = {
  gender: 'female',
  heightCm: 162,
  weightKg: 55,
  chestCm: null,
  waistCm: null,
  hipsCm: null,
};

const measureVisibleHeightCm = (positions: Float32Array) => {
  const heights = [...new Set(bodyModel.triangles)].map((vertex) => positions[vertex * 3 + 1]);
  return (Math.max(...heights) - Math.min(...heights)) * 100;
};

const measureWidthCm = (positions: Float32Array) => {
  let widest = 0;
  for (let start = 0; start < positions.length; start += 3) {
    widest = Math.max(widest, Math.abs(positions[start]));
  }
  return widest * 200;
};

describe('solveBodyShape', () => {
  it.each([
    ['female', 150, 42],
    ['female', 170, 90],
    ['male', 175, 70],
    ['male', 195, 110],
  ] as const)('%s %icm %ikg 마네킹의 키가 입력과 같다', (gender, heightCm, weightKg) => {
    const shape = solveBodyShape(bodyModel, { ...averageWoman, gender, heightCm, weightKg });
    expect(Math.abs(measureVisibleHeightCm(shape.posedPositions) - heightCm)).toBeLessThan(1);
  });

  it('직접 입력한 둘레를 1cm 안쪽으로 맞춘다', () => {
    const { girthsCm } = solveBodyShape(bodyModel, {
      ...averageWoman,
      chestCm: 94,
      waistCm: 78,
      hipsCm: 101,
    });
    expect(Math.abs(girthsCm.chest - 94)).toBeLessThan(1);
    expect(Math.abs(girthsCm.waist - 78)).toBeLessThan(1);
    expect(Math.abs(girthsCm.hips - 101)).toBeLessThan(1);
  });

  it('몸무게가 늘면 추정 둘레도 모두 늘어난다', () => {
    const lighter = solveBodyShape(bodyModel, { ...averageWoman, weightKg: 50 }).girthsCm;
    const heavier = solveBodyShape(bodyModel, { ...averageWoman, weightKg: 75 }).girthsCm;
    expect(heavier.chest).toBeGreaterThan(lighter.chest);
    expect(heavier.waist).toBeGreaterThan(lighter.waist);
    expect(heavier.hips).toBeGreaterThan(lighter.hips);
  });
});

describe('dressMannequin', () => {
  const bodyShape = solveBodyShape(bodyModel, averageWoman);

  it('같은 옷도 큰 사이즈를 입히면 더 넓게 떨어진다', () => {
    const dress = loadGarment('shift-dress');
    const measureDressWidth = (chestCm: number) => {
      const { fittedGarments } = dressMannequin(bodyModel, bodyShape, [
        {
          garment: dress,
          sizeSpec: { chestCm, waistCm: chestCm - 8, hipsCm: chestCm + 6 },
          drape: 0.7,
        },
      ]);
      return measureWidthCm(fittedGarments[0].renderPositions);
    };
    expect(measureDressWidth(107)).toBeGreaterThan(measureDressWidth(92) + 1);
  });

  it('겉옷을 입으면 가려진 안쪽 옷의 면을 그리지 않는다', () => {
    const top = { garment: loadGarment('cable-turtleneck'), sizeSpec: { chestCm: 98 }, drape: 0.7 };
    const coat = { garment: loadGarment('belted-coat'), sizeSpec: { chestCm: 103 }, drape: 0.5 };
    const [topAlone] = dressMannequin(bodyModel, bodyShape, [top]).fittedGarments;
    const [topUnderCoat] = dressMannequin(bodyModel, bodyShape, [top, coat]).fittedGarments;
    expect(topUnderCoat.renderTriangles.length).toBeLessThan(topAlone.renderTriangles.length / 2);
  });

  it('옷을 벗으면 원래 몸을 그대로 보여 준다', () => {
    expect(dressMannequin(bodyModel, bodyShape, []).bodyPositions).toBe(bodyShape.posedPositions);
  });
});
