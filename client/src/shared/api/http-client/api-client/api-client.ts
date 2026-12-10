import { authTokens } from '#shared/api/auth-tokens';
import { HttpClient } from '#shared/api/http-client/http-client';

export const apiClient = new HttpClient('/api', () =>
  authTokens.getAccessToken(),
);
