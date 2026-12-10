import { ADMIN_USERS_PATH } from '#features/admin/api/constants/admin-users-path';
import { ADMIN_USERS_QUERY_KEY } from '#features/admin/api/constants/admin-users-query-key';
import {
  adminUsersResponseSchema,
  type AdminUsersResponse,
} from '#features/admin/api/useAdminUsersQuery/admin-users-response';
import { apiClient, useApiQuery, type QueryState } from '#shared/api';

export const useAdminUsersQuery = (): QueryState<AdminUsersResponse> =>
  useApiQuery<AdminUsersResponse>({
    queryKey: [...ADMIN_USERS_QUERY_KEY],
    queryFn: async () =>
      adminUsersResponseSchema.parse(await apiClient.get(ADMIN_USERS_PATH)),
  });
