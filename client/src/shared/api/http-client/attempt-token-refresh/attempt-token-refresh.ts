import { z } from 'zod';

import { authTokens } from '#shared/api/auth-tokens';
import { fetchFromServer } from '#shared/api/http-client/fetch-from-server';
import { isAccessTokenResponse } from '#shared/api/http-client/is-access-token-response';
import { NetworkError } from '#shared/api/http-client/network-error';
import type { JsonValue } from '#shared/types/json-value';

export const attemptTokenRefresh = async (
  baseUrl: string,
): Promise<boolean> => {
  try {
    const response = await fetchFromServer(`${baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      cache: 'no-store',
    });

    if (!response.ok) {
      return false;
    }

    const data: JsonValue = z.json().parse(await response.json());
    if (isAccessTokenResponse(data)) {
      authTokens.setAccessToken(data.accessToken);
      return true;
    }

    return false;
  } catch (error) {
    if (error instanceof NetworkError) {
      throw error;
    }

    return false;
  }
};
