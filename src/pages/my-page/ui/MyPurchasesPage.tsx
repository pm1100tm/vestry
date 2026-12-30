import { useDocumentTitle } from '@/shared/lib/react-hooks';
import { PurchaseHistory } from '@/widgets/purchase-history';

export function MyPurchasesPage() {
  useDocumentTitle('구매내역');
  return <PurchaseHistory />;
}
