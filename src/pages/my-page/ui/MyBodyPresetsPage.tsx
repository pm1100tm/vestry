import { useDocumentTitle } from '@/shared/lib/react-hooks';
import { BodyPresetManager } from '@/widgets/body-preset-manager';

export function MyBodyPresetsPage() {
  useDocumentTitle('신체정보 프리셋');
  return <BodyPresetManager />;
}
