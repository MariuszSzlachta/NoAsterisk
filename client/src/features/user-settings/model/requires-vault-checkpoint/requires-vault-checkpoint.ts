export const requiresVaultCheckpoint = (
  remoteRevision: number,
  observedRevision?: number,
  highWaterEnvelopeHash?: string,
): boolean =>
  observedRevision !== undefined &&
  observedRevision > 0 &&
  (remoteRevision > observedRevision + 1 ||
    (remoteRevision >= observedRevision && !highWaterEnvelopeHash));
