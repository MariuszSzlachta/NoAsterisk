import { CHECKSUM_BYTES } from '#shared/adapters/vault-protocol/recovery-code/checksum-bytes';

export const checksum = async (
  vmk: Uint8Array,
): Promise<Uint8Array<ArrayBuffer>> => {
  const digest = new Uint8Array(
    await crypto.subtle.digest('SHA-256', vmk.slice().buffer),
  );
  return digest.slice(0, CHECKSUM_BYTES);
};
