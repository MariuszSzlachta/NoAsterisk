import { serverShareContract } from '#shared/api/vault-protocol/issue-server-share/server-share-contract';
import type { ServerShareResponse } from '#shared/api/vault-protocol/issue-server-share/types';
import { isJsonObject } from '#shared/lib/is-json-object';
import type { JsonObject, JsonValue } from '#shared/types/json-value';

export const isServerShareResponse = (
  value: JsonValue | undefined,
): value is JsonObject & ServerShareResponse =>
  isJsonObject(value) &&
  'serverShare' in value &&
  typeof value.serverShare === 'string' &&
  value.serverShare.length === serverShareContract.base64Length &&
  'expiresAt' in value &&
  typeof value.expiresAt === 'string';
