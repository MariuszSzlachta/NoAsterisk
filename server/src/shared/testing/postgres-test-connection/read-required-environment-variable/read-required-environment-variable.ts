export const readRequiredEnvironmentVariable = (
  environment: NodeJS.ProcessEnv,
  name: string,
): string => {
  const value = environment[name];
  if (value === undefined || value.length === 0) {
    throw new Error(
      `${name} is required; run integration tests through npm run test:integration`,
    );
  }

  return value;
};
