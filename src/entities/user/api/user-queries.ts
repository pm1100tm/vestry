import { queryOptions } from '@tanstack/react-query';
import { fetchJson } from '@/shared/api';
import type { UserProfile } from '../model/types';

export const userProfileQueryOptions = (userId: string) =>
  queryOptions({
    queryKey: ['users', userId, 'profile'],
    queryFn: ({ signal }) => fetchJson<UserProfile>(`/users/${userId}/profile.json`, signal),
  });
