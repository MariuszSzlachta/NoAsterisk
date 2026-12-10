import { attemptTokenRefresh } from '#shared/api/http-client/attempt-token-refresh';

export const refreshAccessToken = (() => {
  // All HttpClient instances share one in-flight refresh request.
  let inFlightRefresh: Promise<boolean> | undefined;

  return (baseUrl: string): Promise<boolean> => {
    if (!inFlightRefresh) {
      inFlightRefresh = attemptTokenRefresh(baseUrl).finally(() => {
        inFlightRefresh = undefined;
      });
    }

    return inFlightRefresh;
  };
})();
