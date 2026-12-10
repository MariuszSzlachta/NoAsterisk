export const encodeWebauthnUserHandle = (userId: string): string =>
  Buffer.from(userId, 'utf8').toString('base64url');
