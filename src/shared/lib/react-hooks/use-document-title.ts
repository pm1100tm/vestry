import { useEffect } from 'react';
import { SITE_NAME } from '@/shared/config';

export function useDocumentTitle(pageTitle?: string) {
  useEffect(() => {
    document.title = pageTitle
      ? `${pageTitle} | ${SITE_NAME}`
      : `${SITE_NAME} | 입어보고 고르는 옷 가게`;
  }, [pageTitle]);
}
