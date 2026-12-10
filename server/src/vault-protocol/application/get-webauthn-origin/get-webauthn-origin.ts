export const getWebauthnOrigin = (): string =>
  process.env['CORS_ORIGIN'] ?? 'http://localhost:5173';
