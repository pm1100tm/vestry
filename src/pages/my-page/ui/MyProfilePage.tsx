import { useDocumentTitle } from '@/shared/lib/react-hooks';
import { UserProfile } from '@/widgets/user-profile';

export function MyProfilePage() {
  useDocumentTitle('신상정보');
  return <UserProfile />;
}
