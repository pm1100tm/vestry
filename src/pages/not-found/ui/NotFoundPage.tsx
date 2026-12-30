import { ROUTE_PATTERNS } from '@/shared/config';
import { useDocumentTitle } from '@/shared/lib/react-hooks';
import { ButtonLink, Notice } from '@/shared/ui';
import styles from './NotFoundPage.module.css';

export function NotFoundPage() {
  useDocumentTitle('없는 페이지');
  return (
    <main className={styles.page}>
      <Notice
        title="없는 페이지입니다"
        description="주소를 다시 확인하거나 첫 화면에서 옷을 찾아보세요."
        action={<ButtonLink to={ROUTE_PATTERNS.home}>첫 화면으로 가기</ButtonLink>}
      />
    </main>
  );
}
