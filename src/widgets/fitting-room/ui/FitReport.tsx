import clsx from 'clsx';
import type { FitVerdict, GirthPart, PartFit, SizeRecommendation } from '@/entities/product';
import { Button } from '@/shared/ui';

interface FitReportProps {
  partFits: PartFit[];
  recommendation: SizeRecommendation;
  selectedSizeName: string;
  onSelectSize: (sizeName: string) => void;
}

const PART_LABELS: Record<GirthPart, string> = { chest: '가슴', waist: '허리', hips: '엉덩이' };
const VERDICT_LABELS: Record<FitVerdict, string> = {
  tight: '작아요',
  comfortable: '맞아요',
  loose: '커요',
};

const CELL_CLASS_NAME = 'border-b py-2 text-right font-normal whitespace-nowrap first:text-left';
const HEADER_CELL_CLASS_NAME = clsx(CELL_CLASS_NAME, 'border-ink text-small text-ink-muted');
const BODY_CELL_CLASS_NAME = clsx(CELL_CLASS_NAME, 'border-line');

const formatEase = (easeCm: number) => `${easeCm > 0 ? '+' : ''}${easeCm}cm`;

function describeRecommendation(
  { sizeName, isWithinGuide }: SizeRecommendation,
  selectedSizeName: string,
) {
  if (!isWithinGuide) return `꼭 맞는 사이즈가 없어요. 가장 가까운 사이즈는 ${sizeName}입니다.`;
  if (sizeName === selectedSizeName) return `${sizeName} 사이즈가 내 몸에 가장 잘 맞아요.`;
  return `내 몸에는 ${sizeName} 사이즈가 더 잘 맞아요.`;
}

export function FitReport({
  partFits,
  recommendation,
  selectedSizeName,
  onSelectSize,
}: FitReportProps) {
  return (
    <div className="grid gap-3">
      <p className="font-semibold" role="status">
        {describeRecommendation(recommendation, selectedSizeName)}
      </p>
      <table className="w-full tabular-nums">
        <thead>
          <tr>
            {['부위', '내 몸', `옷 ${selectedSizeName}`, '여유'].map((heading) => (
              <th key={heading} scope="col" className={HEADER_CELL_CLASS_NAME}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {partFits.map(({ part, bodyCm, garmentCm, easeCm, verdict }) => (
            <tr key={part}>
              <th scope="row" className={BODY_CELL_CLASS_NAME}>
                {PART_LABELS[part]}
              </th>
              <td className={BODY_CELL_CLASS_NAME}>{bodyCm}</td>
              <td className={BODY_CELL_CLASS_NAME}>{garmentCm}</td>
              <td className={BODY_CELL_CLASS_NAME}>
                {formatEase(easeCm)}{' '}
                <span
                  className={clsx('font-semibold', verdict !== 'comfortable' && 'text-basting')}
                >
                  {VERDICT_LABELS[verdict]}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {recommendation.sizeName !== selectedSizeName && (
        <Button isFullWidth onClick={() => onSelectSize(recommendation.sizeName)}>
          {recommendation.sizeName} 사이즈로 바꿔 입기
        </Button>
      )}
    </div>
  );
}
