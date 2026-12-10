import { resumePending } from '#shared/adapters/vault-protocol/vault-rotation/resume-pending';
import { rotate } from '#shared/adapters/vault-protocol/vault-rotation/rotate';
import { rotateWithPasskey } from '#shared/adapters/vault-protocol/vault-rotation/rotate-with-passkey';

export const vaultRotation = Object.freeze({
  rotate,
  rotateWithPasskey,
  resumePending,
});
