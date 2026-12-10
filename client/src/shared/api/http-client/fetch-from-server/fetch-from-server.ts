import { NetworkError } from '#shared/api/http-client/network-error';

export const fetchFromServer = async (
  url: string,
  init: RequestInit,
): Promise<Response> => {
  try {
    return await fetch(url, init);
  } catch (error) {
    if (init.signal?.aborted) {
      throw error;
    }

    throw new NetworkError(error);
  }
};
