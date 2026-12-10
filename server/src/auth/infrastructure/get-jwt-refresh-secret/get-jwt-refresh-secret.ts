export const getJwtRefreshSecret = (
  environment: Readonly<Record<string, string | undefined>>,
): string => {
  const refreshSecret = environment['JWT_REFRESH_SECRET'];

  if (!refreshSecret) {
    throw new Error('JWT_REFRESH_SECRET environment variable is required');
  }

  return refreshSecret;
};
