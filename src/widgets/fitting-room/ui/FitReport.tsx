import type { FitVerdict, GirthPart, PartFit, SizeRecommendation } from '@/entities/product';
import { Button } from '@/shared/ui';
import styles from './FitReport.module.css';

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
    <div className={styles.report}>
      <p className={styles.conclusion} role="status">
        {describeRecommendation(recommendation, selectedSizeName)}
      </p>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">부위</th>
            <th scope="col">내 몸</th>
            <th scope="col">옷 {selectedSizeName}</th>
            <th scope="col">여유</th>
          </tr>
        </thead>
        <tbody>
          {partFits.map(({ part, bodyCm, garmentCm, easeCm, verdict }) => (
            <tr key={part}>
              <th scope="row">{PART_LABELS[part]}</th>
              <td>{bodyCm}</td>
              <td>{garmentCm}</td>
              <td className={styles[verdict]}>
                {formatEase(easeCm)}{' '}
                <span className={styles.verdict}>{VERDICT_LABELS[verdict]}</span>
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
