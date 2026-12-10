import { apiClient } from '#shared/api';
import { decodeServerShare } from '#shared/api/vault-protocol/issue-server-share/decode-server-share';
import { isServerShareResponse } from '#shared/api/vault-protocol/issue-server-share/is-server-share-response';

export const issueServerShare = async (
  deviceId: string,
): Promise<Uint8Array<ArrayBuffer>> => {
  if (deviceId.length === 0) {
    throw new Error('Device ID cannot be empty');
  }

  const response = await apiClient.post('/users/me/vault/server-share', {
    deviceId,
  });
  if (!isServerShareResponse(response)) {
    throw new Error('Invalid ServerShare response');
  }

  return decodeServerShare(response.serverShare);
};
