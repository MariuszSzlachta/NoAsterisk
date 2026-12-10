export const passkeyAuthInputLimits: Readonly<
  Record<'encodedField' | 'credentialId' | 'deviceId', number>
> = {
  encodedField: 16_384,
  credentialId: 512,
  deviceId: 128,
};
