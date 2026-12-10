export const generateDeviceSigningKey = async (): Promise<CryptoKeyPair> => {
  const generated = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify'],
  );

  // The temporary private JWK exists only to re-import the key as non-extractable.
  // Keep this order and never persist or log the exported private material.
  const privateJwk = await crypto.subtle.exportKey('jwk', generated.privateKey);
  const publicJwk = await crypto.subtle.exportKey('jwk', generated.publicKey);

  return {
    privateKey: await crypto.subtle.importKey(
      'jwk',
      privateJwk,
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['sign'],
    ),
    publicKey: await crypto.subtle.importKey(
      'jwk',
      publicJwk,
      { name: 'ECDSA', namedCurve: 'P-256' },
      true,
      ['verify'],
    ),
  };
};
