import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/shared/api';

const MAX_RETRY_COUNT = 2;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      // 없는 상품은 다시 요청해도 결과가 같으므로 바로 안내한다.
      retry: (failureCount, error) =>
        failureCount < MAX_RETRY_COUNT && !(error instanceof ApiError && error.status === 404),
    },
  },
});
