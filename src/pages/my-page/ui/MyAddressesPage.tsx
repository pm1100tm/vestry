import { useDocumentTitle } from '@/shared/lib/react-hooks';
import { AddressBook } from '@/widgets/address-book';

export function MyAddressesPage() {
  useDocumentTitle('주소록');
  return <AddressBook />;
}
