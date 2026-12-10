export const assertPublicKeyCredential = (
  credential: Credential | null,
): PublicKeyCredential => {
  if (
    credential === null ||
    typeof PublicKeyCredential === 'undefined' ||
    !(credential instanceof PublicKeyCredential)
  ) {
    throw new Error('Invalid WebAuthn credential');
  }

  return credential;
};
