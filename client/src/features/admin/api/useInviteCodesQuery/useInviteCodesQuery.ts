import { INVITE_CODES_PATH } from '#features/admin/api/constants/invite-codes-path';
import { INVITE_CODES_QUERY_KEY } from '#features/admin/api/constants/invite-codes-query-key';
import {
  inviteCodesResponseSchema,
  type InviteCodesResponse,
} from '#features/admin/api/useInviteCodesQuery/invite-codes-response';
import { apiClient, useApiQuery, type QueryState } from '#shared/api';

export const useInviteCodesQuery = (): QueryState<InviteCodesResponse> =>
  useApiQuery<InviteCodesResponse>({
    queryKey: [...INVITE_CODES_QUERY_KEY],
    queryFn: async () =>
      inviteCodesResponseSchema.parse(await apiClient.get(INVITE_CODES_PATH)),
  });
