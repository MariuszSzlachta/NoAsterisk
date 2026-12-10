/**
 * Keeps access tokens in memory only. Refresh tokens remain in the backend's
 * httpOnly cookie.
 */
export const authTokens = (() => {
  let accessToken: string | undefined;

  return {
    getAccessToken: (): string | undefined => accessToken,

    setAccessToken: (token: string | undefined): void => {
      accessToken = token;
      if (token) {
        window.dispatchEvent(new CustomEvent('auth:login'));
      }
    },

    clear: (): void => {
      accessToken = undefined;
      window.dispatchEvent(new CustomEvent('auth:session-expired'));
    },
  };
})();
