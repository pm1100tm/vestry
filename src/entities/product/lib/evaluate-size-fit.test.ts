import { describe, expect, it } from 'vitest';
import { evaluateSizeFit, recommendSize } from './evaluate-size-fit';

const knitTop = {
  category: 'top' as const,
  easeGuideCm: { minimum: 4, maximum: 16 },
  sizes: [
    { sizeName: 'S', chestCm: 93, lengthCm: 60 },
    { sizeName: 'M', chestCm: 98, lengthCm: 61 },
    { sizeName: 'L', chestCm: 103, lengthCm: 63 },
  ],
};

describe('evaluateSizeFit', () => {
  it('옷 둘레에서 몸 둘레를 뺀 여유를 알려준다', () => {
    const [chestFit] = evaluateSizeFit(knitTop, knitTop.sizes[1], {
      chest: 90,
      waist: 70,
      hips: 95,
    });
    expect(chestFit).toEqual({
      part: 'chest',
      bodyCm: 90,
      garmentCm: 98,
      easeCm: 8,
      verdict: 'comfortable',
    });
  });

  it('여유가 권장 범위보다 작으면 작다고, 크면 크다고 판단한다', () => {
    const verdictFor = (chest: number) =>
      evaluateSizeFit(knitTop, knitTop.sizes[0], { chest, waist: 70, hips: 95 })[0].verdict;
    expect(verdictFor(92)).toBe('tight');
    expect(verdictFor(72)).toBe('loose');
  });

  it('치수가 없는 부위는 결과에서 뺀다', () => {
    const parts = evaluateSizeFit(knitTop, knitTop.sizes[0], { chest: 85, waist: 70, hips: 95 });
    expect(parts.map(({ part }) => part)).toEqual(['chest']);
  });
});

describe('recommendSize', () => {
  it('상의는 떠 있는 허리의 여유를 추천 기준에 넣지 않는다', () => {
    const sizes = [
      { sizeName: 'S', chestCm: 93, waistCm: 89, lengthCm: 60 },
      { sizeName: 'M', chestCm: 98, waistCm: 94, lengthCm: 61 },
    ];
    const recommended = recommendSize({ ...knitTop, sizes }, { chest: 87, waist: 60, hips: 95 });
    expect(recommended).toEqual({ sizeName: 'M', isWithinGuide: true });
  });

  it('몸이 커질수록 큰 사이즈를 추천한다', () => {
    const recommendFor = (chest: number) =>
      recommendSize(knitTop, { chest, waist: 70, hips: 95 }).sizeName;
    expect(recommendFor(82)).toBe('S');
    expect(recommendFor(88)).toBe('M');
    expect(recommendFor(95)).toBe('L');
  });

  it('맞는 사이즈가 없으면 가장 가까운 사이즈와 함께 범위를 벗어났다고 알린다', () => {
    expect(recommendSize(knitTop, { chest: 125, waist: 110, hips: 120 })).toEqual({
      sizeName: 'L',
      isWithinGuide: false,
    });
  });
});
