import { USERS_ME_PATH } from '#features/user-settings/api/constants/users-me-path';
import {
  profileResponseSchema,
  type ProfileResponse,
} from '#features/user-settings/api/useProfileQuery/profile-response';
import { apiClient } from '#shared/api';

export const requestProfile = (() => {
  let inFlightRequest: Promise<ProfileResponse> | undefined;

  return (): Promise<ProfileResponse> => {
    if (inFlightRequest !== undefined) {
      return inFlightRequest;
    }

    const request = apiClient
      .get(USERS_ME_PATH)
      .then((response) => profileResponseSchema.parse(response))
      .finally(() => {
        inFlightRequest = undefined;
      });
    inFlightRequest = request;
    return request;
  };
})();
