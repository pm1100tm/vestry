import type { Product, ProductSize } from '../model/types';

export type GirthPart = 'chest' | 'waist' | 'hips';
export type FitVerdict = 'tight' | 'comfortable' | 'loose';

export interface PartFit {
  part: GirthPart;
  bodyCm: number;
  garmentCm: number;
  /** 옷 둘레에서 몸 둘레를 뺀 값. 음수면 원단이 늘어나야 들어간다. */
  easeCm: number;
  verdict: FitVerdict;
}

export interface SizeRecommendation {
  sizeName: string;
  /** 추천 사이즈도 여유 범위를 벗어나는지 */
  isWithinGuide: boolean;
}

const GIRTH_PARTS: GirthPart[] = ['chest', 'waist', 'hips'];

/** 상의와 원피스의 허리는 몸에 붙지 않고 떠 있는 부위라, 남아도 헐렁하다고 보지 않는다. */
const isFloatingPart = (part: GirthPart, { category }: Pick<Product, 'category'>) =>
  part === 'waist' && category !== 'bottom';

/** 허리와 엉덩이가 남는 것보다 모자란 것이 더 불편하므로 더 크게 감점한다. */
const TIGHTNESS_PENALTY = 2;

export function evaluateSizeFit(
  product: Pick<Product, 'easeGuideCm' | 'category'>,
  size: ProductSize,
  bodyGirthsCm: Record<GirthPart, number>,
): PartFit[] {
  const { minimum, maximum } = product.easeGuideCm;
  const garmentGirthsCm: Record<GirthPart, number | undefined> = {
    chest: size.chestCm,
    waist: size.waistCm,
    hips: size.hipsCm,
  };
  return GIRTH_PARTS.flatMap((part) => {
    const garmentCm = garmentGirthsCm[part];
    if (garmentCm === undefined) return [];
    const bodyCm = Math.round(bodyGirthsCm[part]);
    const easeCm = garmentCm - bodyCm;
    const isTooLoose = easeCm > maximum && !isFloatingPart(part, product);
    const verdict: FitVerdict = easeCm < minimum ? 'tight' : isTooLoose ? 'loose' : 'comfortable';
    return [{ part, bodyCm, garmentCm, easeCm, verdict }];
  });
}

export function recommendSize(
  product: Pick<Product, 'easeGuideCm' | 'category' | 'sizes'>,
  bodyGirthsCm: Record<GirthPart, number>,
): SizeRecommendation {
  const { minimum, maximum } = product.easeGuideCm;
  const idealEaseCm = (minimum + maximum) / 2;
  const candidates = product.sizes.map((size) => {
    const partFits = evaluateSizeFit(product, size, bodyGirthsCm);
    const deviation = partFits.reduce((total, { part, easeCm, verdict }) => {
      if (verdict === 'tight') return total + 100 + (minimum - easeCm) * TIGHTNESS_PENALTY;
      if (verdict === 'loose') return total + 50 + (easeCm - maximum);
      if (isFloatingPart(part, product)) return total;
      return total + Math.abs(easeCm - idealEaseCm) / 10;
    }, 0);
    return {
      sizeName: size.sizeName,
      deviation,
      isWithinGuide: partFits.every(({ verdict }) => verdict === 'comfortable'),
    };
  });
  const [best] = candidates.sort((a, b) => a.deviation - b.deviation);
  return { sizeName: best.sizeName, isWithinGuide: best.isWithinGuide };
}
